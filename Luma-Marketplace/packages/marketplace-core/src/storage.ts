import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CopyObjectCommand,
  CreateMultipartUploadCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListPartsCommand,
  S3Client,
  UploadPartCommand,
  type Part,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { partSize, PART_BYTES } from "./storage-contract";

export class StorageUnavailable extends Error {}
export class IncompleteUpload extends Error {}
export type ObjectUpload = {
  id: string;
  object_key: string;
  multipart_id: string;
  size_bytes: number;
};

export function storage() {
  const {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_PRIVATE_BUCKET,
  } = process.env;
  if (
    !R2_ACCOUNT_ID ||
    !/^[a-f\d]{32}$/i.test(R2_ACCOUNT_ID) ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_PRIVATE_BUCKET
  ) {
    throw new StorageUnavailable("Private asset storage is unavailable.");
  }
  const client = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return { client, bucket: R2_PRIVATE_BUCKET };
}

export const originalKey = (id: string) => "originals/" + id;
export const downloadKey = (id: string) => "published/" + id;

export async function beginMultipart(id: string) {
  const { client, bucket } = storage();
  const result = await client.send(
    new CreateMultipartUploadCommand({
      Bucket: bucket,
      Key: originalKey(id),
      ContentType: "application/octet-stream",
      Metadata: { variant: id },
    }),
  );
  if (!result.UploadId)
    throw new StorageUnavailable("Storage did not issue an upload ID.");
  return result.UploadId;
}

function objectFields(upload: ObjectUpload) {
  return { Key: upload.object_key, UploadId: upload.multipart_id };
}

export async function signPart(upload: ObjectUpload, number: number) {
  const { client, bucket } = storage();
  const command = new UploadPartCommand({
    Bucket: bucket,
    ...objectFields(upload),
    PartNumber: number,
    ContentLength: partSize(upload.size_bytes, number),
  });
  return getSignedUrl(client, command, {
    expiresIn: 300,
    signableHeaders: new Set(["content-length"]),
  });
}

export async function listParts(upload: ObjectUpload) {
  const { client, bucket } = storage();
  const result = await client.send(
    new ListPartsCommand({ Bucket: bucket, ...objectFields(upload) }),
  );
  if (result.IsTruncated) throw new IncompleteUpload("Too many parts.");
  return result.Parts ?? [];
}

export function validatedParts(bytes: number, parts: Part[]) {
  if (parts.length !== Math.ceil(bytes / PART_BYTES))
    throw new IncompleteUpload("Upload every part before finishing.");
  return parts.map((part, i) => {
    if (
      part.PartNumber !== i + 1 ||
      part.Size !== partSize(bytes, i + 1) ||
      !part.ETag
    ) {
      throw new IncompleteUpload(
        "Part size or order differs from the upload reservation.",
      );
    }
    return { PartNumber: part.PartNumber, ETag: part.ETag };
  });
}

export async function abortMultipart(upload: ObjectUpload) {
  const { client, bucket } = storage();
  try {
    await client.send(
      new AbortMultipartUploadCommand({
        Bucket: bucket,
        ...objectFields(upload),
      }),
    );
  } catch (error) {
    if (!(error instanceof Error && error.name === "NoSuchUpload")) throw error;
  }
}

export async function completeMultipart(upload: ObjectUpload) {
  const { client, bucket } = storage();
  // An earlier completion can succeed at R2 before its database transaction commits.
  const head = async () => {
    try {
      const found = await client.send(
        new HeadObjectCommand({ Bucket: bucket, Key: upload.object_key }),
      );
      if (
        found.Metadata?.variant !== upload.id ||
        found.ContentLength !== upload.size_bytes
      ) {
        throw new IncompleteUpload(
          "Completed object does not match the upload reservation.",
        );
      }
      return true;
    } catch (e) {
      if (e instanceof Error && ["NotFound", "NoSuchKey"].includes(e.name))
        return false;
      throw e;
    }
  };
  if (await head()) return;
  try {
    const parts = validatedParts(upload.size_bytes, await listParts(upload));
    await client.send(
      new CompleteMultipartUploadCommand({
        Bucket: bucket,
        ...objectFields(upload),
        MultipartUpload: { Parts: parts },
      }),
    );
  } catch (error) {
    if (!(await head())) throw error;
  }
}

export async function deliver(id: string, filename: string) {
  const { client, bucket } = storage();
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: downloadKey(id),
      ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      ResponseContentType: "application/octet-stream",
    }),
    { expiresIn: 60 },
  );
}

export async function readQuarantine(id: string, signal: AbortSignal) {
  const { client, bucket } = storage();
  return client.send(
    new GetObjectCommand({ Bucket: bucket, Key: originalKey(id) }),
    { abortSignal: signal },
  );
}

export async function promote(id: string, etag: string) {
  const { client, bucket } = storage();
  await client.send(
    new CopyObjectCommand({
      Bucket: bucket,
      Key: downloadKey(id),
      CopySource: bucket + "/" + originalKey(id),
      CopySourceIfMatch: etag,
      ContentType: "application/octet-stream",
      ContentDisposition: "attachment",
      MetadataDirective: "REPLACE",
    }),
  );
}
