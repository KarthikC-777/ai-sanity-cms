export const config1 = {
  id: "editor-1",
  settings: {
    scene: {
      effects: {
        noise: {
          premultiply: true,
          blendFunction: 29,
          opacity: 1.1,
        },
        vignette: {
          offset: 0.5,
          darkness: 0.5,
          eskil: false,
          blendFunction: 23,
        },
      },
      background: {
        scale: [50, 10, 10],
        floor: 1,
        color1: "#cccccc",
        color2: "#aaaaaa",
        stops: [0, 1],
        fog: {
          enabled: false,
          color: "#ffffff",
          near: 1,
          far: 100,
        },
      },
      lights: {
        pointLight1Enabled: false,
        pointLight2Enabled: false,
        directionalLightShadowEnabled: true,
        pointLight1ShadowEnabled: false,
        pointLight2ShadowEnabled: false,
      },
      shapes: [
        {
          position: [0, 1, 0],
          size: 0.5,
          color: "#ccc",
          id: "sphere-gj8Po",
          type: "sphere",
        },
        {
          position: [1.5, 0.75, 1],
          size: 0.4,
          color: "#eee",
          id: "cube-jsTXV",
          type: "cube",
        },
        {
          position: [-1.5, 0.75, 1],
          size: 0.5,
          color: "#fff",
          id: "cylinder-8veVA",
          type: "cylinder",
        },
      ],
    },
    theatre: {
      sheetsById: {
        "9bc633e8-1425-4696-a1b7-19ba6fe4 Sheet": {
          staticOverrides: {
            byObject: {
              "Shapes / cylinder-8veVA": {
                material: {
                  color: {
                    r: 0.4,
                    g: 0.4,
                    b: 0.4,
                    a: 1,
                  },
                },
                rotation: {
                  x: 1.410_000_000_000_001,
                  y: -0.159_999_999_999_999_92,
                  z: -1.320_000_000_000_001,
                },
                position: {
                  x: -1.42,
                  y: 2.449_999_999_999_993_5,
                },
              },
            },
          },
        },
      },
      definitionVersion: "0.4.0",
      revisionHistory: ["ZQaR6bygJx82PXql", "OP3i8y9Rx6d-mi7F"],
    },
  },
};
