pragma ComponentBehavior: Bound
import QtQuick
import QtQuick3D
import QtQuick3D.Particles3D
import qs.core

// The Gate's scene (spec 5.6): the painted scenery in 3D space, embers
// drifting up. Created only while locked (Loader) and destroyed on unlock (spec 5.8.10).
View3D {
    id: view

    property int embersPerSecond: 18

    environment: SceneEnvironment {
        backgroundMode: SceneEnvironment.Color
        clearColor: Theme.ink
        antialiasingMode: SceneEnvironment.MSAA
        antialiasingQuality: SceneEnvironment.Medium
    }

    PerspectiveCamera {
        id: cam
        position: Qt.vector3d(0, 0, 600)
        fieldOfView: 45
        clipFar: 4000
        // The camera drifts slowly only while locked; the whole scene is unloaded on unlock.
        SequentialAnimation on x {
            // rule-exception: R4 ambient drift of the lock scene, exists only while locked
            loops: Animation.Infinite
            // rule-exception: R7 ambient 24 s drift, not a UI transition
            NumberAnimation { from: -40; to: 40; duration: 24000; easing.type: Easing.InOutSine }
            // rule-exception: R7 ambient 24 s drift, not a UI transition
            NumberAnimation { from: 40; to: -40; duration: 24000; easing.type: Easing.InOutSine }
        }
    }

    Model {   // the painted scene, far enough back that the drifting camera slides the embers over it
        source: "#Rectangle"
        position: Qt.vector3d(0, 0, -1500)
        scale: Qt.vector3d(30, 18.75, 1)
        materials: PrincipledMaterial {
            lighting: PrincipledMaterial.NoLighting
            baseColorMap: Texture { source: Worlds.url("image") }
        }
    }

    ParticleSystem3D {
        SpriteParticle3D {
            id: ember
            sprite: Texture { sourceItem: Rectangle { width: 32; height: 32; radius: 16; color: Theme.ember; visible: false } }
            maxAmount: 200
            color: Theme.ember
            colorVariation: Qt.vector4d(0.1, 0.2, 0, 0.3)
            billboard: true
            fadeInDuration: 800
            fadeOutDuration: 1500
            blendMode: SpriteParticle3D.Screen
        }
        ParticleEmitter3D {
            particle: ember
            position: Qt.vector3d(0, -240, -200)
            shape: ParticleShape3D { type: ParticleShape3D.Cube; extents: Qt.vector3d(700, 10, 300) }
            emitRate: view.embersPerSecond
            lifeSpan: 7000
            particleScale: 0.6
            particleScaleVariation: 0.4
            velocity: VectorDirection3D { direction: Qt.vector3d(0, 45, 0); directionVariation: Qt.vector3d(25, 15, 10) }
        }
        Wander3D { globalAmount: Qt.vector3d(30, 10, 10); globalPace: Qt.vector3d(0.2, 0.1, 0.1) }
    }
}
