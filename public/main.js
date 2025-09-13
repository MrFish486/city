import * as three from 'three';

const scene = new three.Scene();
const camera = new three.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

camera.lookAt(0,0,0);

const renderer = new three.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

var dl = new three.DirectionalLight(0xffffff, 10);
dl.position.set(0,0,1);
scene.add(dl);

const seed = Math.random();
console.log(`seed=${seed}`);
const main = new city(seed, 20);
main.generate();
camera.position.set(0,-1 * main.size,10);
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
	asphalt : new three.MeshBasicMaterial({map: new three.TextureLoader().load("/textures/asphalt.jpg", e => [e.repeat.set(main.size, main.size), e.wrapS = three.RepeatWrapping, e.wrapT = three.RepeatWrapping])})
}

materials.building = [materials.building_side, materials.building_side, materials.building_side, materials.building_side, materials.building_top, materials.building_top];

var movementDelta = [0, 0];
var mouseDown = false;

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

var ground = new three.PlaneGeometry(main.size, main.size);

scene.add(new three.Mesh(
	new three.PlaneGeometry(main.size + 1, main.size + 1),
	materials.asphalt
));

console.log(main);

for (let x = 0; x < main.size; x ++) {
	for (let y = 0; y < main.size; y ++) {
		if (main.lots[x][y].type == "park") {
			let box = new three.Mesh(
				new three.BoxGeometry(0.8, 0.8, 0.5),
				materials.grass
			);
			scene.add(box);
			box.position.set(x - main.size / 2, y - main.size / 2, 0);
		} else if (main.lots[x][y].type == "building") {
			let box = new three.Mesh(
				new three.BoxGeometry(0.8, 0.8, main.lots[x][y].property * 4, 1, 1, 1),
				materials.building
			);
			scene.add(box);
			box.position.set(x - main.size / 2, y - main.size / 2, main.lots[x][y].property * 2);
		} else if (main.lots[x][y].type == "empty") {
			let box = new three.Mesh(
				new three.BoxGeometry(0.8, 0.8, 0.3, 1, 1, 1),
				materials.grey
			);
			scene.add(box);
			box.position.set(x - main.size / 2, y - main.size / 2, 0.2);
		}
	}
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

renderer.render(scene, camera);
