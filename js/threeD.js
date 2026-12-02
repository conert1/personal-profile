// // import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
// import * as THREE from "three";
// import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
// // Scene
// const scene = new THREE.Scene();
// scene.background = new THREE.Color(0x87ceeb);

// // Camera
// const camera = new THREE.PerspectiveCamera(
// 75,
// window.innerWidth / window.innerHeight,
// 0.1,
// 1000
// );

// camera.position.set(0, 5, 10);
// camera.lookAt(0, 0, 0);

// // Renderer
// const renderer = new THREE.WebGLRenderer({ antialias: true });
// renderer.setSize(window.innerWidth, window.innerHeight);
// document.body.appendChild(renderer.domElement);

// // Ground
// const groundGeometry = new THREE.PlaneGeometry(50, 50);
// const groundMaterial = new THREE.MeshStandardMaterial({
// color: 0x228b22
// });

// const ground = new THREE.Mesh(groundGeometry, groundMaterial);
// ground.rotation.x = -Math.PI / 2;
// ground.position.y = 0;
// scene.add(ground);

// // Grid helper (helps visualize movement)
// const grid = new THREE.GridHelper(50, 50);
// scene.add(grid);

// // Lighting
// const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
// scene.add(ambientLight);

// const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
// directionalLight.position.set(10, 20, 10);
// scene.add(directionalLight);

// // // Player
// // const player = new THREE.Mesh(
// // new THREE.BoxGeometry(1, 1, 1),
// // new THREE.MeshStandardMaterial({ color: 0xff0000 })
// // );




// // player.position.set(0, 0.5, 0);
// // scene.add(player);










// // Player
// const player = new THREE.Group();
// player.position.set(0, 0, 0);
// scene.add(player);

// // Load 3D character
// const loader = new GLTFLoader();

// loader.load(
//     // "./models/threejs_humanoid.glb",
//     "./public/models/threejs_humanoid.glb",
//     (gltf) => {
//         const character = gltf.scene;

//         character.scale.set(1, 1, 1);

//         player.add(character);

//         console.log("Character loaded successfully");
//     },
//     undefined,
//     (error) => {
//         console.error("Error loading character:", error);
//     }
// );













// // Movement settings
// const keys = {};

// const speed = 0.15;

// window.addEventListener("keydown", (event) => {
// keys[event.key.toLowerCase()] = true;
// });

// window.addEventListener("keyup", (event) => {
// keys[event.key.toLowerCase()] = false;
// });




// // // Animation loop
// function animate() {
//     requestAnimationFrame(animate);

//     const moveSpeed = 0.15;
//     const turnSpeed = 0.04;

//     // Turn left and right
//     if (keys["a"] || keys["arrowleft"]) {
//         player.rotation.y += turnSpeed;
//     }

//     if (keys["d"] || keys["arrowright"]) {
//         player.rotation.y -= turnSpeed;
//     }

//     // Move forward and backward
//     if (keys["w"] || keys["arrowup"]) {
//         player.translateZ(-moveSpeed);
//     }

//     if (keys["s"] || keys["arrowdown"]) {
//         player.translateZ(moveSpeed);
//     }

//     // Ground boundaries
//     player.position.x = Math.max(-25, Math.min(25, player.position.x));
//     player.position.z = Math.max(-25, Math.min(25, player.position.z));

//     // Camera follows player rotation
//     const cameraOffset = new THREE.Vector3(0, 5, 10);

//     const rotatedOffset = cameraOffset.clone()
//         .applyAxisAngle(
//             new THREE.Vector3(0, 1, 0),
//             player.rotation.y
//         );

//     camera.position.copy(player.position).add(rotatedOffset);

//     camera.lookAt(player.position);

//     renderer.render(scene, camera);
// }

// animate();

// // Handle browser resizing
// window.addEventListener("resize", () => {
// camera.aspect = window.innerWidth / window.innerHeight;
// camera.updateProjectionMatrix();

// renderer.setSize(window.innerWidth, window.innerHeight);

// });























import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// ==========================================
// SCENE
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// ==========================================
// CAMERA
// ==========================================

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 5, 10);
camera.lookAt(0, 0, 0);

// ==========================================
// RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.body.appendChild(renderer.domElement);

// ==========================================
// GROUND
// ==========================================

const groundGeometry = new THREE.PlaneGeometry(50, 50);

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x228b22
});

const ground = new THREE.Mesh(groundGeometry, groundMaterial);

ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;

scene.add(ground);

// Grid helper
const grid = new THREE.GridHelper(50, 50);
scene.add(grid);

// ==========================================
// LIGHTING
// ==========================================

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);

directionalLight.position.set(10, 20, 10);

scene.add(directionalLight);

// ==========================================
// PLAYER
// ==========================================

const player = new THREE.Group();

player.position.set(0, 0, 0);

scene.add(player);

// ==========================================
// WALKING ANIMATION VARIABLES
// ==========================================

let characterModel = null;
let walkParts = null;
let walkTime = 0;

const clock = new THREE.Clock();

// ==========================================
// LOAD 3D CHARACTER
// ==========================================

const loader = new GLTFLoader();

loader.load(
    "./public/models/threejs_humanoid.glb",

    (gltf) => {

        const character = gltf.scene;

        character.scale.set(1, 1, 1);

        player.add(character);

        characterModel = character;

        character.updateMatrixWorld(true);

        // Create joint pivots
        function createPivot(name, x, y, z) {

            const pivot = new THREE.Group();

            pivot.name = name;

            pivot.position.set(x, y, z);

            character.add(pivot);

            return pivot;
        }

        // Find body parts
        const getPart = (name) => {
            const part = character.getObjectByName(name);

            if (!part) {
                console.warn(`Body part not found: ${name}`);
            }

            return part;
        };

        // ======================================
        // LEFT LEG
        // ======================================

        const leftHip = createPivot(
            "LeftHip",
            -0.19,
            0.88,
            0
        );

        const leftThigh = getPart("LeftThigh");

        if (leftThigh) {
            leftHip.attach(leftThigh);
        }

        const leftKnee = createPivot(
            "LeftKnee",
            -0.19,
            0.40,
            0
        );

        const leftShin = getPart("LeftShin");
        const leftShoe = getPart("LeftShoe");

        if (leftShin) leftKnee.attach(leftShin);
        if (leftShoe) leftKnee.attach(leftShoe);

        leftHip.attach(leftKnee);

        // ======================================
        // RIGHT LEG
        // ======================================

        const rightHip = createPivot(
            "RightHip",
            0.19,
            0.88,
            0
        );

        const rightThigh = getPart("RightThigh");

        if (rightThigh) {
            rightHip.attach(rightThigh);
        }

        const rightKnee = createPivot(
            "RightKnee",
            0.19,
            0.40,
            0
        );

        const rightShin = getPart("RightShin");
        const rightShoe = getPart("RightShoe");

        if (rightShin) rightKnee.attach(rightShin);
        if (rightShoe) rightKnee.attach(rightShoe);

        rightHip.attach(rightKnee);

        // ======================================
        // LEFT ARM
        // ======================================

        const leftShoulder = createPivot(
            "LeftShoulder",
            -0.43,
            1.78,
            0
        );

        const leftUpperArm = getPart("LeftUpperArm");

        if (leftUpperArm) {
            leftShoulder.attach(leftUpperArm);
        }

        const leftElbow = createPivot(
            "LeftElbow",
            -0.43,
            1.36,
            0
        );

        const leftForearm = getPart("LeftForearm");
        const leftHand = getPart("LeftHand");

        if (leftForearm) leftElbow.attach(leftForearm);
        if (leftHand) leftElbow.attach(leftHand);

        leftShoulder.attach(leftElbow);

        // ======================================
        // RIGHT ARM
        // ======================================

        const rightShoulder = createPivot(
            "RightShoulder",
            0.43,
            1.78,
            0
        );

        const rightUpperArm = getPart("RightUpperArm");

        if (rightUpperArm) {
            rightShoulder.attach(rightUpperArm);
        }

        const rightElbow = createPivot(
            "RightElbow",
            0.43,
            1.36,
            0
        );

        const rightForearm = getPart("RightForearm");
        const rightHand = getPart("RightHand");

        if (rightForearm) rightElbow.attach(rightForearm);
        if (rightHand) rightElbow.attach(rightHand);

        rightShoulder.attach(rightElbow);

        // ======================================
        // STORE JOINTS
        // ======================================

        walkParts = {
            leftHip,
            rightHip,

            leftKnee,
            rightKnee,

            leftShoulder,
            rightShoulder,

            leftElbow,
            rightElbow
        };

        console.log("Character loaded with walking joints!");

    },

    undefined,

    (error) => {
        console.error("Error loading character:", error);
    }
);

// ==========================================
// MOVEMENT SETTINGS
// ==========================================

const keys = {};

const moveSpeed = 0.15;
const turnSpeed = 0.04;

// Keyboard events
window.addEventListener("keydown", (event) => {

    keys[event.key.toLowerCase()] = true;

});

window.addEventListener("keyup", (event) => {

    keys[event.key.toLowerCase()] = false;

});

// Prevent stuck movement when browser loses focus
window.addEventListener("blur", () => {

    Object.keys(keys).forEach((key) => {
        keys[key] = false;
    });

});

// ==========================================
// ANIMATION LOOP
// ==========================================

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    // ======================================
    // TURNING
    // ======================================

    if (keys["a"] || keys["arrowleft"]) {
        player.rotation.y += turnSpeed;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.rotation.y -= turnSpeed;
    }

    // ======================================
    // MOVEMENT
    // ======================================

    if (keys["w"] || keys["arrowup"]) {
        player.translateZ(-moveSpeed);
    }

    if (keys["s"] || keys["arrowdown"]) {
        player.translateZ(moveSpeed);
    }

    // ======================================
    // CHECK MOVEMENT
    // ======================================

    const isMoving =
        keys["w"] ||
        keys["s"] ||
        keys["arrowup"] ||
        keys["arrowdown"];

    // ======================================
    // WALKING ANIMATION
    // ======================================

    if (walkParts && characterModel) {

        if (isMoving) {

            walkTime += delta * 9;

            const swing = Math.sin(walkTime) * 0.55;

            // Legs
            walkParts.leftHip.rotation.x = swing;
            walkParts.rightHip.rotation.x = -swing;

            // Knees
            walkParts.leftKnee.rotation.x =
                Math.max(0, -swing) * 0.8;

            walkParts.rightKnee.rotation.x =
                Math.max(0, swing) * 0.8;

            // Arms
            walkParts.leftShoulder.rotation.x = -swing * 0.8;
            walkParts.rightShoulder.rotation.x = swing * 0.8;

            // Elbows
            walkParts.leftElbow.rotation.x = 0.15;
            walkParts.rightElbow.rotation.x = 0.15;

            // Body bounce
            characterModel.position.y =
                Math.abs(Math.sin(walkTime * 2)) * 0.035;

        } else {

            // Return joints to resting position
            Object.values(walkParts).forEach((joint) => {

                joint.rotation.x = THREE.MathUtils.damp(
                    joint.rotation.x,
                    0,
                    10,
                    delta
                );

            });

            // Return body to original height
            characterModel.position.y = THREE.MathUtils.damp(
                characterModel.position.y,
                0,
                10,
                delta
            );

        }

    }

    // ======================================
    // GROUND BOUNDARIES
    // ======================================

    player.position.x = Math.max(
        -25,
        Math.min(25, player.position.x)
    );

    player.position.z = Math.max(
        -25,
        Math.min(25, player.position.z)
    );

    // ======================================
    // CAMERA FOLLOW
    // ======================================

    const cameraOffset = new THREE.Vector3(0, 5, 10);

    const rotatedOffset = cameraOffset.clone().applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.rotation.y
    );

    camera.position.copy(player.position).add(rotatedOffset);

    camera.lookAt(player.position);

    // ======================================
    // RENDER
    // ======================================

    renderer.render(scene, camera);

}

animate();

// ==========================================
// WINDOW RESIZING
// ==========================================

window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});