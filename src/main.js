// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants

window.addEventListener("DOMContentLoaded", () => {
  const ecran = document.getElementById("ecran-entree");
  const bouton = document.getElementById("btn-entrer");
  let programmationElectriqueDemarree = false;
  let surveillanceZoneDemarree = false;

  const clignoterLumieres = (duree) => {
    const lumieres = Array.from(document.querySelectorAll("a-light")).map(
      (element) => ({
        element,
        intensite: element.getAttribute("light").intensity,
      })
    );
    const ampoules = Array.from(
      document.querySelectorAll(
        'a-box[color="#ffe48a"], a-sphere[color="#ffdf8a"]'
      )
    ).map((element) => ({
      element,
      couleur: element.getAttribute("color"),
    }));

    const appliquerEtat = (allume) => {
      lumieres.forEach(({ element, intensite }) => {
        element.setAttribute("light", "intensity", allume ? intensite : 0);
      });
      ampoules.forEach(({ element, couleur }) => {
        element.setAttribute("color", allume ? couleur : "#27241a");
      });
    };

    const fin = Date.now() + duree;
    appliquerEtat(false);
    const intervalId = window.setInterval(() => {
      if (Date.now() >= fin) {
        window.clearInterval(intervalId);
        appliquerEtat(true);
        return;
      }

      appliquerEtat(Math.random() > 0.45);
    }, 100);
  };

  bouton.addEventListener("click", () => {
    // 1. Masquer l'écran d'accueil
    ecran.style.opacity = "0";
    setTimeout(() => ecran.remove(), 1000);

    // 2. Réveiller le contexte audio et lancer les sons en autoplay
    const scene = document.querySelector("a-scene");
    if (
      scene.audioListener &&
      scene.audioListener.context.state === "suspended"
    ) {
      scene.audioListener.context.resume();
    }

    document.querySelectorAll("[sound]").forEach((el) => {
      const comp = el.components.sound;
      if (comp && comp.data.autoplay && !comp.isPlaying) {
        comp.playSound();
      }
    });

    const demarrerSonsElectriques = () => {
      if (programmationElectriqueDemarree) return;
      programmationElectriqueDemarree = true;

      const lampes = Array.from(document.querySelectorAll(".son-electrique"));
      if (lampes.length === 0) {
        console.error("Aucun élément sonore électrique n'a été trouvé.");
        return;
      }

      const jouerSonElectrique = () => {
        const lampe = lampes[Math.floor(Math.random() * lampes.length)];
        lampe.components.sound.playSound();
        window.setTimeout(jouerSonElectrique, 22000 + Math.random() * 6000);
      };

      window.setTimeout(jouerSonElectrique, 22000 + Math.random() * 6000);
    };

    const demarrerSurveillanceZone = () => {
      if (surveillanceZoneDemarree) return;
      surveillanceZoneDemarree = true;

      const zone = document.getElementById("zone-son-boom");
      const tete = document.getElementById("tete");
      const limitesZone = new THREE.Box3().setFromObject(zone.object3D);
      const positionJoueur = new THREE.Vector3();
      const intervalId = window.setInterval(() => {
        tete.object3D.getWorldPosition(positionJoueur);
        if (
          positionJoueur.x < limitesZone.min.x ||
          positionJoueur.x > limitesZone.max.x ||
          positionJoueur.z < limitesZone.min.z ||
          positionJoueur.z > limitesZone.max.z ||
          positionJoueur.y <= limitesZone.max.y
        ) {
          return;
        }

        window.clearInterval(intervalId);
        document.getElementById("son-boom-zone").components.sound.playSound();
        document
          .getElementById("son-lumiere-zap-zone")
          .components.sound.playSound();
        clignoterLumieres(3000);

        document
          .querySelectorAll(".fichiers-a-faire-tomber")
          .forEach((fichier) => {
            const position = fichier.getAttribute("position");
            const rotation = fichier.getAttribute("rotation");
            const duree = 500 + Math.random() * 700;
            const delai = Math.random() * 800;
            const destinationX = Math.max(
              -4.1,
              Math.min(4.1, position.x + (Math.random() - 0.5) * 1.4)
            );
            const destinationZ = Math.max(
              -4.1,
              Math.min(4.1, position.z + (Math.random() - 0.5) * 1.4)
            );
            const rotationX =
              rotation.x +
              (Math.random() < 0.5 ? -1 : 1) * (70 + Math.random() * 35);
            const rotationY = rotation.y + (Math.random() - 0.5) * 90;
            const rotationZ =
              rotation.z +
              (Math.random() < 0.5 ? -1 : 1) * (70 + Math.random() * 35);

            fichier.setAttribute("animation__chute", {
              property: "position",
              to: `${destinationX} ${position.y + 0.12} ${destinationZ}`,
              dur: duree,
              delay: delai,
              easing: "easeOutQuad",
            });
            fichier.setAttribute("animation__rotation_chute", {
              property: "rotation",
              to: `${rotationX} ${rotationY} ${rotationZ}`,
              dur: duree,
              delay: delai,
              easing: "easeOutQuad",
            });
            window.setTimeout(() => {
              fichier.setAttribute("animation__atterrissage", {
                property: "position",
                to: `${destinationX} ${position.y} ${destinationZ}`,
                dur: 250,
                easing: "easeInQuad",
              });
            }, delai + duree);
          });
      }, 100);
    };

    if (scene.hasLoaded) {
      demarrerSonsElectriques();
      demarrerSurveillanceZone();
    } else {
      scene.addEventListener("loaded", demarrerSonsElectriques, {
        once: true,
      });
      scene.addEventListener("loaded", demarrerSurveillanceZone, {
        once: true,
      });
    }
  });
});
