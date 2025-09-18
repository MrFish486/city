import * as three from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const scene = new three.Scene();
const camera = new three.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new three.WebGLRenderer({preserveDrawingBuffer : true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

var dl = new three.DirectionalLight(0xffffff, 10);
dl.position.set(0,0,1);
scene.add(dl);

var w = 0.1;

const seed = Math.random();
console.log(`seed=${seed}`);
const main = new city(seed);
main.generate_alg2(50, 3, 20);
main.addGrammaredBuildings(10000);
main.merge(2);
camera.position.set(0, -main.scale / 2, 20);
camera.lookAt(0,0,0);
var lt = n => {
	let q = new three.TextureLoader().load(n);
	q.colorspace = three.SRGBColorSpace
	q.side = three.FrontSide;
	return q;
}
const materials = {
	grey : new three.MeshStandardMaterial({color: 0x707070, roughness: 0.2}),
	grass : new three.MeshBasicMaterial({map: new three.TextureLoader().load("/textures/grass.jpg")}),
	building_side : new three.MeshBasicMaterial({map: lt("/textures/building_side.jpg")}),
	building_top : new three.MeshBasicMaterial({map: lt("/textures/building_top.jpg")}),
	asphalt : new three.MeshBasicMaterial({map: new three.TextureLoader().load("/textures/asphalt.jpg", e => [e.repeat.set(w, w), e.wrapS = three.RepeatWrapping, e.wrapT = three.RepeatWrapping])}),
	skyboxtop : new three.MeshBasicMaterial({map: lt("/textures/skybox_top.jpg")}),
	skybox_side : new three.MeshBasicMaterial({map: lt("/textures/skybox_side.jpg")}),
	tree : new three.MeshBasicMaterial({map: lt("/textures/tree.jpg")}),
	foundation : new three.MeshBasicMaterial({map: lt("/textures/foundation.jpg")})
}

materials.building = [materials.building_side, materials.building_side, materials.building_side, materials.building_side, materials.building_top, materials.building_top];

//var movementDelta = [0, 0];
//var mouseDown = false;

const c = new OrbitControls(camera, renderer.domElement);

c.keys = {
	LEFT: 'ArrowLeft', //left arrow
	UP: 'ArrowUp', // up arrow
	RIGHT: 'ArrowRight', // right arrow
	BOTTOM: 'ArrowDown' // down arrow
}

c.mouseButtons = {
	LEFT: three.MOUSE.PAN,
	RIGHT: three.MOUSE.ROTATE
}

renderer.setAnimationLoop(() => {
	/*if (movementDelta[0] != 0 || movementDelta[1] != 0) {
		//camera.position.x += movementDelta[0] / 100;
		camera.position.z += movementDelta[1] / 100;
		camera.lookAt(0,0,0); 
		movementDelta = [0, 0];
	}*/
	c.update();
	renderer.render(scene, camera);
});


/*var mat = new three.MeshStandardMaterial({color: 0x331212, roughness: 0.6, metalness: 0.1});
var shape = new three.Mesh(
	new three.SphereGeometry(3, 10, 10),
	mat
);

scene.add(shape);*/

var ground = new three.PlaneGeometry(main.scale, main.scale);

scene.add(new three.Mesh(
	ground,
	materials.grass
));

for (let i = 0; i < main.edges.length; i ++) {
	var vertices = new Float32Array([
		main.edges[i].nodes[0].x - main.scale / 2, main.edges[i].nodes[0].y - main.scale / 2, 0,
		main.edges[i].nodes[1].x - main.scale / 2, main.edges[i].nodes[1].y - main.scale / 2, 0,
	]);
	var vertices = [
		new three.Vector3(main.edges[i].nodes[0].x - main.scale / 2, main.edges[i].nodes[0].y - main.scale / 2, 0),
		new three.Vector3(main.edges[i].nodes[1].x - main.scale / 2, main.edges[i].nodes[1].y - main.scale / 2, 0)
	];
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
	mesh.scale.z = 0;
	mesh.position.z = 0.001;
	scene.add(mesh);
}

for (let i = 0; i < main.nodes.length; i ++) {
	let g = new three.Mesh (
		new three.CircleGeometry(w, 32),
		materials.asphalt
	);
	scene.add(g);
	g.position.set(main.nodes[i].x - main.scale / 2, main.nodes[i].y - main.scale / 2, 0.002);
}

for (let i = 0; i < main.buildings.length; i ++) {
	let g = new three.Mesh (
		new three.BoxGeometry(main.buildings[i].width || w * 2, main.buildings[i].depth || w * 2, main.buildings[i].height || w * 2),
		materials.building
	);
	let f = new three.Mesh (
		new three.BoxGeometry(main.buildings[i].width + w || w + (w * 2), main.buildings[i].depth + w || w + (w * 2), w),
		materials.foundation
	);
	scene.add(f);
	scene.add(g);
	g.position.set(main.buildings[i].x - main.scale / 2, main.buildings[i].y - main.scale / 2, main.buildings[i].height / 2 || w);
	g.rotation.set(0, 0, Math.PI * main.buildings[i].rotz);
	f.position.set(main.buildings[i].x - main.scale / 2, main.buildings[i].y - main.scale / 2, 0);
	f.rotation.set(0, 0, Math.PI * main.buildings[i].rotz);
}

for (let i = 0; i < main.trees.length; i ++) {
	let g = new three.Mesh (
		new three.ConeGeometry(main.trees[i].radius, main.trees[i].height, 20, 20),
		materials.tree
	);
	scene.add(g);
	g.position.set(main.trees[i].x - main.scale / 2, main.trees[i].y - main.scale / 2, main.trees[i].height / 2 || w);
	g.rotation.set(Math.PI / 2, Math.PI * main.trees[i].rotz, 0 );
}

/*document.onclick = async () => {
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
}*/

document.onkeydown = e => {
	if (e.keyCode == 83) {
		console.log(renderer.domElement);
		window.open(document.all[9].toDataUrl("image/png"));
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
