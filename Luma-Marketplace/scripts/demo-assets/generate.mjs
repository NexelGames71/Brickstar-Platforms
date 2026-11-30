// Run with Node.js to reproduce the four private upload fixtures.
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const tau = 2 * Math.PI;
const round = (value) => Number(value.toFixed(5));
const manifest = [];

function output(name, content) {
  const bytes = Buffer.from(content);
  writeFileSync(new URL(name, import.meta.url), bytes);
  manifest.push({ name, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") });
}

function sphere(segments = 16, rings = 8) {
  const vertices = [[0, 1, 0]];
  const faces = [];
  for (let j = 1; j < rings; j++) {
    const latitude = Math.PI * j / rings;
    for (let i = 0; i < segments; i++) {
      const angle = tau * i / segments;
      vertices.push([Math.sin(latitude) * Math.cos(angle), Math.cos(latitude), Math.sin(latitude) * Math.sin(angle)]);
    }
  }
  const bottom = vertices.push([0, -1, 0]) - 1;
  for (let i = 0; i < segments; i++) {
    const next = (i + 1) % segments;
    faces.push([0, 1 + next, 1 + i]);
    for (let j = 0; j < rings - 2; j++) {
      const a = 1 + j * segments + i;
      const b = 1 + j * segments + next;
      faces.push([a, b, a + segments], [b, b + segments, a + segments]);
    }
    faces.push([bottom - segments + i, bottom - segments + next, bottom]);
  }
  return { vertices, faces };
}

function box() {
  return {
    vertices: [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
    faces: [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]],
  };
}

function makeObj() {
  let offset = 1;
  const lines = ["# Luma Lab local demo, meters, Y up"];
  return {
    add(name, mesh, pos, scale, roll = 0) {
      lines.push("o " + name);
      for (const [x, y, z] of mesh.vertices) {
        const vx = scale[0] * x, vy = scale[1] * y;
        const p = [
          pos[0] + vx * Math.cos(roll) - vy * Math.sin(roll),
          pos[1] + vx * Math.sin(roll) + vy * Math.cos(roll),
          pos[2] + z * scale[2],
        ];
        lines.push("v " + p.map(round).join(" "));
      }
      for (const indices of mesh.faces) lines.push("f " + indices.map((v) => v + offset).join(" "));
      offset += mesh.vertices.length;
    },
    bytes() { return lines.join("\n") + "\n"; },
  };
}

function wayfinder() {
  const scene = makeObj();
  const orb = sphere(), block = box();
  scene.add("Scout_body", orb, [0, .65, 0], [.62,.4,.49]);
  scene.add("Scout_lens", orb, [0,.66,.44], [.22,.19,.11]);
  scene.add("Scout_sensor", orb, [0,1.1,0], [.18,.05,.18]);
  scene.add("Sensor_pivot", block, [0,1.02,0], [.04,.07,.04]);
  for (const side of [-1,1]) for (const front of [-1,1]) {
    const id = (side > 0 ? "R" : "L") + (front > 0 ? "front" : "rear");
    scene.add(id + "_strut", block, [side*.53,.36,front*.29], [.06,.25,.07], side*.42);
    scene.add(id + "_toe", orb, [side*.64,.10,front*.29], [.14,.07,.12]);
  }
  scene.add("Relay_base", block, [1.64,.09,0], [.24,.09,.24]);
  scene.add("Relay_mast", block, [1.64,.4,0], [.05,.26,.05]);
  scene.add("Relay_dish", orb, [1.64,.74,0], [.32,.07,.32], .82);
  scene.add("Relay_oscillator", orb, [1.64,.79,0], [.08,.12,.08]);
  output("wayfinder-scout.obj", scene.bytes());
}

function verdantPassage() {
  const scene = makeObj();
  const brick = box();
  for (let row = 0; row < 3; row++) {
    const z = row * 2.8;
    for (const side of [-1,1]) {
      scene.add("Pier_foot_" + row + "_" + side, brick, [side*1.64,.18,z], [.49,.18,.51]);
      for (let layer = 0; layer < 3; layer++) {
        scene.add("Pier_" + [row,side,layer].join("_"), brick, [side*1.64,.8+layer*.86,z], [.37 + .015*(2-layer),.42,.39]);
      }
    }
    // Each voussoir tapers radially; gaps expose the masonry even without a material.
    for (let i = 0; i < (row === 2 ? 4 : 11); i++) {
      const angles = [(i+.02)*Math.PI/11,(i+.98)*Math.PI/11];
      const points = [[1.30,angles[0]],[2.0,angles[0]],[2.0,angles[1]],[1.30,angles[1]]];
      const vertices = [-.4,.4].flatMap((depth) => points.map(([radius,ang]) =>
        [radius*Math.cos(ang),2.94+radius*Math.sin(ang),depth]));
      scene.add("Arch_" + row + "_stone_" + i, {vertices, faces:brick.faces}, [0,0,z], [1,1,1]);
    }
  }
  output("verdant-passage.obj", scene.bytes());
}

function glacialMatter() {
  const mesh = sphere(18, 10);
  const positions = Buffer.alloc(mesh.vertices.length * 12);
  mesh.vertices.flat().forEach((value,i) => positions.writeFloatLE(value,i*4));
  const triangles = mesh.faces.flat();
  const indices = Buffer.alloc(triangles.length * 2);
  triangles.forEach((value,i) => indices.writeUInt16LE(value,i*2));
  const data = Buffer.concat([positions,indices]);
  const samples = [
    ["Glacier blue metal",[.06,.29,.44,1],.94,.22],
    ["Seafoam polymer",[.17,.61,.51,1],.02,.28],
    ["Porous turquoise stone",[.23,.43,.41,1],0,.93],
    ["Frosted charcoal",[.05,.09,.11,1],.53,.65],
  ];
  const document = {
    asset: {version:"2.0",generator:"Luma Lab demo asset generator"},
    scene:0, scenes:[{nodes:samples.map((_,i) => i)}],
    nodes:samples.map(([name],i) => ({name,mesh:i,translation:[(i-1.5)*2.25,1,0]})),
    materials:samples.map(([name,baseColorFactor,metallicFactor,roughnessFactor]) => ({name,pbrMetallicRoughness:{baseColorFactor,metallicFactor,roughnessFactor}})),
    meshes:samples.map((_,material) => ({primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material}]})),
    buffers:[{byteLength:data.length,uri:"data:application/octet-stream;base64,"+data.toString("base64")}],
    bufferViews:[{buffer:0,byteOffset:0,byteLength:positions.length,target:34962},{buffer:0,byteOffset:positions.length,byteLength:indices.length,target:34963}],
    accessors:[{bufferView:0,componentType:5126,count:mesh.vertices.length,type:"VEC3",min:mesh.vertices[0].map((_,i)=>Math.min(...mesh.vertices.map(v=>v[i]))),max:mesh.vertices[0].map((_,i)=>Math.max(...mesh.vertices.map(v=>v[i])))},
      {bufferView:0,componentType:5126,count:mesh.vertices.length,type:"VEC3"},{bufferView:1,componentType:5123,count:triangles.length,type:"SCALAR"}],
  };
  output("glacial-matter.gltf",JSON.stringify(document,null,2)+"\n");
}

function pulseCircuit() {
  const sampleRate = 44100, bpm = 120;
  const frames = sampleRate * 4;
  const wav = Buffer.alloc(44 + frames * 4);
  wav.write("RIFF",0); wav.writeUInt32LE(wav.length-8,4); wav.write("WAVEfmt ",8);
  wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(2,22);
  wav.writeUInt32LE(sampleRate,24); wav.writeUInt32LE(sampleRate*4,28);
  wav.writeUInt16LE(4,32); wav.writeUInt16LE(16,34); wav.write("data",36); wav.writeUInt32LE(frames*4,40);
  const notes = [48,55,58,63,51,58,62,65,46,53,58,62,43,50,55,58];
  const halfBeat = 30 / bpm;
  for (let i = 0; i < frames; i++) {
    const t = i/sampleRate, step = Math.floor(t/halfBeat), local = t-step*halfBeat;
    const hz = 440 * 2**((notes[step]-69)/12);
    const envelope = Math.min(1,local/.006,(halfBeat-local)/.014) * Math.exp(-local*11);
    const phase = tau*hz*local;
    const pluck = envelope * (.36*Math.sin(phase) + .08*Math.sin(phase*2) + .04*Math.sin(phase*3));
    const kickTime = t % (2*halfBeat);
    const kick = .34*Math.sin(tau*(50*kickTime+1.6*(1-Math.exp(-kickTime*45))))*
      Math.exp(-kickTime*28)*Math.min(1,(2*halfBeat-kickTime)/.01);
    const pan = step%2 === 0 ? .95 : .65;
    [kick + pan*pluck,kick + (1.6-pan)*pluck].forEach((v,c) => wav.writeInt16LE(Math.round(v*32767),44 + i*4 + c*2));
  }
  output("pulse-circuit.wav",wav);
}

wayfinder();
verdantPassage();
glacialMatter();
pulseCircuit();
writeFileSync(new URL("manifest.json", import.meta.url),JSON.stringify(manifest,null,2)+"\n");

