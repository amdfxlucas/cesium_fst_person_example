// Sandcastle uses the 'start' function to initialize the example

import * as Cesium from "cesium";

function start() {
    // --- 1. VIEWER AND TILESET SETUP ---
    const viewer = new Cesium.Viewer('cesiumContainer', {
        // Disable unnecessary widgets for a cleaner first-person view
        animation: false,
        timeline: false,
        baseLayerPicker: false,
        // Ensure scene is 3D
        sceneMode: Cesium.SceneMode.SCENE3D
    });

    // Load the 3D Tileset (New York City buildings from Cesium Ion)
    try {
        const tileset = viewer.scene.primitives.add(
            new Cesium.Cesium3DTileset({
                url: Cesium.IonResource.fromAssetId(75343)
            })
        );
        
        // --- 2. INITIAL CAMERA POSITION ---
        // Fly the camera to a low-altitude, ground-level position over the tileset
        viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(-74.01889, 40.71618, 5.0), // ~5 meters altitude
            orientation: {
                heading: Cesium.Math.toRadians(0.0),
                pitch: Cesium.Math.toRadians(-10.0), // Look slightly down
                roll: 0.0
            },
            duration: 3 // Slow fly-in for effect
        });

    } catch (error) {
        console.error(`Error loading tileset: ${error}`);
    }


    // --- 3. FIRST-PERSON CONTROL CONFIGURATION ---

    // A. Enable Collision Detection (CRITICAL for "walking")
    // This makes the camera stay above the ground/tileset geometry.
    viewer.scene.screenSpaceCameraController.enableCollisionDetection = true;

    // B. Disable Default Camera Controls (Optional, but recommended for cleaner FPV)
    // We disable the default mouse controls (Left/Middle button) which cause orbiting/zooming.
    viewer.scene.screenSpaceCameraController.enableTilt = false;
    viewer.scene.screenSpaceCameraController.enableLook = false; // We will handle 'look' ourselves

    // C. Disable the home button to prevent interruption
    // viewer.homeButton.viewModel.command.removeAll();
    
    // Set a speed factor for movement
    const moveRate = 0.5; // Meters per frame

    // Key press state tracking
    const keys = {
        w: false,
        s: false,
        a: false,
        d: false
    };

    // --- 4. KEYBOARD EVENT LISTENERS ---

    document.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        if (keys.hasOwnProperty(key)) {
            keys[key] = true;
            // Prevent browser default behavior (like scrolling)
            e.preventDefault(); 
        }
    });

    document.addEventListener('keyup', (e) => {
        const key = e.key.toLowerCase();
        if (keys.hasOwnProperty(key)) {
            keys[key] = false;
        }
    });

    // --- 5. MOUSE LOOK BEHAVIOR ---

    // The default behavior for the right mouse button (look) is usually acceptable
    // and mimics many FPS games. We just need to make sure the camera isn't moving
    // when the mouse is dragged.
    viewer.scene.screenSpaceCameraController.enableRotate = true; // Use right-click to rotate view

    
    // --- 6. MAIN MOVEMENT LOOP (preUpdate) ---
    
    // Use the preUpdate event to move the camera every frame, ensuring smooth movement
    viewer.scene.preUpdate.addEventListener(() => {
        const camera = viewer.camera;

        // Determine the magnitude of movement based on distance from the target
        const distance = Cesium.Cartesian3.distance(camera.position, viewer.scene.camera.pickEllipsoid(new Cesium.Cartesian2(viewer.canvas.clientWidth / 2, viewer.canvas.clientHeight / 2)) || camera.position);
        
        // Adjust speed based on how far the camera is from the ground
        // This makes movement slower when "walking" and faster when "flying"
        const actualMoveRate = (distance < 50) ? moveRate : distance / 100;
        
        
        // W: Move Forward
        if (keys.w) {
            camera.moveForward(actualMoveRate);
        }

        // S: Move Backward
        if (keys.s) {
            camera.moveBackward(actualMoveRate);
        }

        // A: Strafe Left
        if (keys.a) {
            camera.moveLeft(actualMoveRate);
        }

        // D: Strafe Right
        if (keys.d) {
            camera.moveRight(actualMoveRate);
        }
    });
}

// Call the start function to run the example
start();