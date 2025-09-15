import * as three from 'three';

const scene = new three.Scene();
const camera = new three.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);


const renderer = new three.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

var dl = new three.DirectionalLight(0xffffff, 10);
dl.position.set(0,0,1);
scene.add(dl);

const seed = Math.random();
console.log(`seed=${seed}`);
const main = new city(seed);
main.generate(2, 3, 20);
main.merge(200);
camera.position.set(0, -main.scale / 2, 20);
camera.lookAt(0,0,0);
var lt = n => {
	let q = new three.TextureLoader().load(n);
	q.colorspace = three.SRGBColorSpace
	return q;
}
const materials = {
	grey : new three.MeshStandardMaterial({color: 0x707070, roughness: 0.2}),
	grass : new three.MeshBasicMaterial({map: new three.TextureLoader().load("/textures/grass.jpg")}),
	building_side : new three.MeshBasicMaterial({map: lt("/textures/building_side.jpg")}),
	building_top : new three.MeshBasicMaterial({map: lt("/textures/building_top.jpg")}),
	asphalt : new three.MeshBasicMaterial({map: new three.TextureLoader().load("/textures/asphalt.jpg", e => [e.repeat.set(main.scale, main.scale), e.wrapS = three.RepeatWrapping, e.wrapT = three.RepeatWrapping])}),
	skybox_top : new three.MeshBasicMaterial({map: lt("/textures/skybox_top.jpg")}),
	skybox_side : new three.MeshBasicMaterial({map: lt("/textures/skybox_side.jpg")})
}

materials.building = [materials.building_side, materials.building_side, materials.building_side, materials.building_side, materials.building_top, materials.building_top];

var movementDelta = [0, 0];
var mouseDown = false;
var w = 0.1;

renderer.setAnimationLoop(() => {
	if (movementDelta[0] != 0 || movementDelta[1] != 0) {
		//camera.position.x += movementDelta[0] / 100;
		camera.position.z += movementDelta[1] / 100;
		camera.lookAt(0,0,0); 
		movementDelta = [0, 0];
	}
	renderer.render(scene, camera);
});


/*var mat = new three.MeshStandardMaterial({color: 0x331212, roughness: 0.6, metalness: 0.1});
var shape = new three.Mesh(
	new three.SphereGeometry(3, 10, 10),
	mat
);

scene.add(shape);*/

var ground = new three.PlaneGeometry(main.scale * 2, main.scale * 2);

scene.add(new three.Mesh(
	ground,
	materials.grass
));

console.log(main);

for (let i = 0; i < main.edges.length; i ++) {
	var vertices = new Float32Array([
		main.edges[i].nodes[0].x - main.scale / 2, main.edges[i].nodes[0].y - main.scale / 2, 0,
		main.edges[i].nodes[1].x - main.scale / 2, main.edges[i].nodes[1].y - main.scale / 2, 0,
	]);
	var vertices = [
		new three.Vector3(main.edges[i].nodes[0].x - main.scale / 2, main.edges[i].nodes[0].y - main.scale / 2, 0),
		new three.Vector3(main.edges[i].nodes[1].x - main.scale / 2, main.edges[i].nodes[1].y - main.scale / 2, 0)
	]
	var geom = new three.TubeGeometry(
		new three.CatmullRomCurve3(vertices),
		1,
		w,
		3,
		false
	);
	var mesh = new three.Mesh (
		geom,
		materials.asphalt
	)
	mesh.scale.z = 0.001;
	mesh.position.z = 0.1;
	scene.add(mesh);
}

for (let i = 0; i < main.nodes.length; i ++) {
	let g = new three.Mesh (
		new three.CircleGeometry(w, 32),
		materials.asphalt
	)
	scene.add(
		g
	);
	g.position.set(main.nodes[i].x - main.scale / 2, main.nodes[i].y - main.scale / 2, 0.1);
}

document.onclick = async () => {
	document.body.requestPointerLock();
}
document.onmousemove = e => {
	if (mouseDown) {
		movementDelta = [e.movementX, e.movementY];
	}
}

document.onmousedown = () => {
	mouseDown = true;
}

document.onmouseup = () => {
	mouseDown = false;
}

document.onkeydown = e => {
	if (e.keyCode == 38) {
		movementDelta[1] = 50;
	} else if (e.keyCode == 40) {
		movementDelta[1] = -50;
	}
}

renderer.render(scene, camera);

var loader = new three.CubeTextureLoader();
var texture = loader.load([
	"/textures/skybox_top.jpg",
	"/textures/skybox_top.jpg",
	"/textures/skybox_top.jpg",
	"/textures/skybox_top.jpg",
	"/textures/skybox_top.jpg",
	"/textures/skybox_top.jpg"
]);

scene.background = texture;
