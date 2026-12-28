import * as THREE from "three";
import type { GameContext, GameDefinition, GameSession } from "../../shared/src";
import { coastalRushManifest } from "./manifest";
import { KeyboardInputProvider, TouchInputProvider } from "../../shared/src";

import "./styles.css";

const ROAD_LENGTH = 260;
const ROAD_WIDTH = 13;
const SAVE_KEY = "best-distance";

export const coastalRush: GameDefinition = {
  manifest: coastalRushManifest,
  async createSession(root: HTMLElement, context: GameContext): Promise<GameSession> {
    return new CoastalRushSession(root, context);
  },
};

class CoastalRushSession implements GameSession {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 900);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly world = new THREE.Group();
  private readonly car = new THREE.Group();
  private readonly keyboard: KeyboardInputProvider;
  private readonly touch: TouchInputProvider;
  private readonly clock = new THREE.Clock();
  private readonly root: HTMLElement;
  private readonly resizeObserver: ResizeObserver;
  private readonly onVisibilityChange = (): void => {
    if (document.visibilityState !== "visible" && !this.paused) this.pause();
  };
  private readonly ui: { speed: HTMLElement; distance: HTMLElement; best: HTMLElement; message: HTMLElement };
  private readonly wheels: THREE.Mesh[] = [];
  private readonly traffic: Array<{ group: THREE.Group; hit: boolean }> = [];
  private animationFrame = 0;
  private disposed = false;
  private paused = false;
  private speed = 0;
  private distance = 0;
  private bestDistance = 0;
  private steer = 0;
  private lateralOffset = 0;
  private worldOffset = 0;
  private crashTimer = 0;
  private impactTimer = 0;

  constructor(root: HTMLElement, context: GameContext) {
    this.root = root;
    root.innerHTML = this.markup();
    root.classList.add("coastal-root");
    const canvasHost = root.querySelector<HTMLElement>(".cr-canvas");
    if (!canvasHost) throw new Error("Zone de rendu Coastal Rush introuvable.");

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, context.reducedMotion ? 1 : 1.75));
    this.keyboard = new KeyboardInputProvider();
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    canvasHost.append(this.renderer.domElement);

    this.ui = {
      speed: root.querySelector<HTMLElement>("[data-speed]")!,
      distance: root.querySelector<HTMLElement>("[data-distance]")!,
      best: root.querySelector<HTMLElement>("[data-best]")!,
      message: root.querySelector<HTMLElement>("[data-message]")!,
    };
    this.touch = new TouchInputProvider(root);
    this.bestDistance = this.readBest();
    this.ui.best.textContent = Math.floor(this.bestDistance).toString();

    this.buildWorld();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(root);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    root.querySelector<HTMLButtonElement>("[data-pause]")?.addEventListener("click", this.togglePause);
    root.querySelector<HTMLButtonElement>("[data-exit]")?.addEventListener("click", this.exit);
    this.resize();
    this.animate();
  }

  pause(): void {
    this.paused = true;
    this.ui.message.textContent = "PAUSE";
    this.ui.message.classList.add("is-visible");
  }

  resume(): void {
    if (this.disposed) return;
    this.paused = false;
    this.ui.message.classList.remove("is-visible");
    this.clock.getDelta();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.writeBest();
    cancelAnimationFrame(this.animationFrame);
    this.resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.keyboard.dispose();
    this.touch.dispose();
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        geometries.add(object.geometry);
        const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
        meshMaterials.forEach((material) => materials.add(material));
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.root.classList.remove("coastal-root");
  }

  private markup(): string {
    return `
      <main class="cr-game" aria-label="Coastal Rush">
        <div class="cr-canvas"></div>
        <div class="cr-topbar">
          <button class="cr-icon-button" data-exit aria-label="Retour à la bibliothèque">←</button>
          <div class="cr-brand"><span>COASTAL</span><strong>RUSH</strong></div>
          <button class="cr-icon-button" data-pause aria-label="Mettre en pause">Ⅱ</button>
        </div>
        <section class="cr-hud" aria-live="polite">
          <div><span>VITESSE</span><strong><b data-speed>0</b><small> km/h</small></strong></div>
          <div><span>DISTANCE</span><strong><b data-distance>0</b><small> m</small></strong></div>
          <div><span>RECORD</span><strong><b data-best>0</b><small> m</small></strong></div>
        </section>
        <div class="cr-message" data-message>PAUSE</div>
        <div class="cr-controls" aria-label="Commandes de conduite">
          <div class="cr-steering">
            <button data-game-action="move-left" aria-label="Tourner à gauche">‹</button>
            <button data-game-action="move-right" aria-label="Tourner à droite">›</button>
          </div>
          <div class="cr-pedals">
            <button data-game-action="secondary" aria-label="Freiner">FREIN</button>
            <button data-game-action="primary" aria-label="Accélérer">ACCÉLÉRER</button>
          </div>
        </div>
        <div class="cr-hint">ZQSD / WASD ou flèches · Espace pour accélérer · Échap pour pause</div>
      </main>`;
  }

  private buildWorld(): void {
    this.scene.background = new THREE.Color("#91c9df");
    this.scene.fog = new THREE.Fog("#b8d7d9", 85, 360);
    this.scene.add(new THREE.HemisphereLight("#e6f7ff", "#6a806c", 2.0));
    const sun = new THREE.DirectionalLight("#fff1d2", 3.2);
    sun.position.set(-35, 65, -45);
    this.scene.add(sun);
    this.scene.add(this.world);

    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(900, 900),
      new THREE.MeshStandardMaterial({ color: "#287d91", roughness: 0.42, metalness: 0.08 }),
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -1.5, -120);
    this.scene.add(sea);

    const roadMaterial = new THREE.MeshStandardMaterial({ color: "#303a42", roughness: 0.94 });
    const shoulderMaterial = new THREE.MeshStandardMaterial({ color: "#d9d2bd", roughness: 1 });
    const lineMaterial = new THREE.MeshStandardMaterial({ color: "#f6e8b6", roughness: 0.8 });
    const roadVertices: number[] = [];
    const shoulderVertices: number[] = [];
    const roadIndices: number[] = [];
    const shoulderIndices: number[] = [];
    const steps = 520;
    for (let i = 0; i <= steps; i++) {
      const z = 22 - (ROAD_LENGTH * 2 * i / steps);
      const center = this.roadCenter(z);
      const nextZ = z - 0.1;
      const tangent = this.roadCenter(nextZ) - center;
      const normal = 1 / Math.sqrt(1 + tangent * tangent);
      const half = ROAD_WIDTH / 2;
      roadVertices.push(center - normal * half, 0, z, center + normal * half, 0, z);
      shoulderVertices.push(center - normal * (half + 1.5), -0.02, z, center - normal * half, -0.02, z);
      shoulderVertices.push(center + normal * half, -0.02, z, center + normal * (half + 1.5), -0.02, z);
      if (i < steps) {
        const a = i * 2;
        roadIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        const s = i * 4;
        shoulderIndices.push(s, s + 1, s + 4, s + 1, s + 5, s + 4, s + 2, s + 3, s + 6, s + 3, s + 7, s + 6);
      }
    }
    const roadGeometry = new THREE.BufferGeometry();
    roadGeometry.setAttribute("position", new THREE.Float32BufferAttribute(roadVertices, 3));
    roadGeometry.setIndex(roadIndices);
    roadGeometry.computeVertexNormals();
    const road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.position.y = 0.04;
    this.world.add(road);

    const shoulderGeometry = new THREE.BufferGeometry();
    shoulderGeometry.setAttribute("position", new THREE.Float32BufferAttribute(shoulderVertices, 3));
    shoulderGeometry.setIndex(shoulderIndices);
    shoulderGeometry.computeVertexNormals();
    const shoulders = new THREE.Mesh(shoulderGeometry, shoulderMaterial);
    shoulders.position.y = 0.03;
    this.world.add(shoulders);

    for (let z = -ROAD_LENGTH * 2 + 10; z < 22; z += 10) {
      const center = this.roadCenter(z);
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 3.2), lineMaterial);
      dash.position.set(center, 0.095, z);
      this.world.add(dash);
    }

    const cliffMaterial = new THREE.MeshStandardMaterial({ color: "#b28c69", roughness: 1 });
    const greenMaterial = new THREE.MeshStandardMaterial({ color: "#496f58", roughness: 1 });
    let rockIndex = 0;
    for (let z = -ROAD_LENGTH * 2 + 5; z < 18; z += 13) {
      const center = this.roadCenter(z);
      for (const side of [-1, 1]) {
        const rock = new THREE.Mesh(
          new THREE.DodecahedronGeometry(5 + (Math.abs(z) % 4), 1),
          side < 0 ? cliffMaterial : greenMaterial,
        );
        rock.position.set(center + side * (13 + (rockIndex % 5) * 1.5), 1.2, z);
        rock.scale.set(1.3, 0.8 + (rockIndex % 4) * 0.12, 1.8);
        this.world.add(rock);
      }
      rockIndex += 1;
    }

    this.buildTraffic();
    this.buildCar();
    this.scene.add(this.car);
    this.car.position.set(this.roadCenter(0), 0, 0);
    this.camera.position.set(0, 7.4, 12.5);
    this.camera.lookAt(0, 1.1, -17);
  }

  private buildTraffic(): void {
    const bodyGeometry = new THREE.BoxGeometry(1.9, 0.58, 3.6);
    const cabinGeometry = new THREE.BoxGeometry(1.45, 0.66, 1.65);
    const bodyMaterials = [
      new THREE.MeshPhysicalMaterial({ color: "#e7b64f", metalness: 0.35, roughness: 0.34, clearcoat: 0.7 }),
      new THREE.MeshPhysicalMaterial({ color: "#4b8da4", metalness: 0.42, roughness: 0.3, clearcoat: 0.7 }),
      new THREE.MeshPhysicalMaterial({ color: "#e8e4d8", metalness: 0.25, roughness: 0.38, clearcoat: 0.6 }),
    ];
    const cabinMaterial = new THREE.MeshPhysicalMaterial({ color: "#203746", metalness: 0.2, roughness: 0.2 });
    const wheelGeometry = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 14);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: "#14191d", roughness: 0.95 });

    for (let i = 0; i < 6; i += 1) {
      const z = -48 - i * 36;
      const lane = [-3.1, 0, 3.1][i % 3];
      const group = new THREE.Group();
      const body = new THREE.Mesh(bodyGeometry, bodyMaterials[i % bodyMaterials.length]);
      body.position.y = 0.72;
      group.add(body);
      const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
      cabin.position.set(0, 1.31, -0.12);
      group.add(cabin);
      for (const x of [-0.98, 0.98]) {
        for (const wheelZ of [-1.12, 1.12]) {
          const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(x, 0.42, wheelZ);
          group.add(wheel);
        }
      }
      group.position.set(this.roadCenter(z) + lane, 0, z);
      this.world.add(group);
      this.traffic.push({ group, hit: false });
    }
  }

  private buildCar(): void {
    const paint = new THREE.MeshPhysicalMaterial({ color: "#f05b3f", metalness: 0.55, roughness: 0.28, clearcoat: 0.9 });
    const glass = new THREE.MeshPhysicalMaterial({ color: "#183548", metalness: 0.25, roughness: 0.16, clearcoat: 1 });
    const rubber = new THREE.MeshStandardMaterial({ color: "#111418", roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.62, 4.1), paint);
    body.position.y = 0.8;
    this.car.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 1.8), glass);
    cabin.position.set(0, 1.42, -0.25);
    this.car.add(cabin);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.2, 1.2), paint);
    hood.position.set(0, 1.08, -1.35);
    this.car.add(hood);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 0.22), rubber);
    bumper.position.set(0, 0.58, -2.02);
    this.car.add(bumper);
    for (const x of [-1.12, 1.12]) {
      for (const z of [-1.35, 1.35]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.28, 20), rubber);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.52, z);
        this.car.add(wheel);
        this.wheels.push(wheel);
      }
    }
    const lightMaterial = new THREE.MeshStandardMaterial({ color: "#fff2c6", emissive: "#ffbf64", emissiveIntensity: 1.8 });
    for (const x of [-0.72, 0.72]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.06), lightMaterial);
      lamp.position.set(x, 0.92, -2.08);
      this.car.add(lamp);
    }
  }

  private roadCenter(z: number): number {
    return Math.sin((z / ROAD_LENGTH) * Math.PI * 2) * 12 + Math.sin((z / ROAD_LENGTH) * Math.PI * 4) * 3.2;
  }

  private animate = (): void => {
    if (this.disposed) return;
    this.animationFrame = requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.05);
    if (!this.paused) {
      this.update(delta);
      this.renderer.render(this.scene, this.camera);
    } else {
      const keyboard = this.keyboard.read();
      const touch = this.touch.read();
      if (keyboard.justPressed.has("pause") || touch.justPressed.has("pause")) this.resume();
    }
  };

  private update(delta: number): void {
    const keys = this.keyboard.read();
    const touch = this.touch.read();
    const pressed = new Set([...keys.pressed, ...touch.pressed]);
    const justPressed = new Set([...keys.justPressed, ...touch.justPressed]);
    if (justPressed.has("pause")) this.togglePause();
    if (this.paused) return;

    const accelerating = pressed.has("primary");
    const braking = pressed.has("secondary") || pressed.has("move-down");
    const targetSpeed = accelerating ? 54 : 31;
    this.speed += ((braking ? 8 : targetSpeed) - this.speed) * Math.min(1, delta * (braking ? 4.5 : 1.15));
    this.speed = THREE.MathUtils.clamp(this.speed, 0, 68);

    const steering = (pressed.has("move-right") ? 1 : 0) - (pressed.has("move-left") ? 1 : 0);
    this.steer += (steering - this.steer) * Math.min(1, delta * 5);
    const travel = this.speed * delta * 0.78;
    this.worldOffset += travel;
    this.distance += travel;
    this.worldOffset %= ROAD_LENGTH;
    this.world.position.z = this.worldOffset;

    const roadX = this.roadCenter(-this.worldOffset);
    this.lateralOffset = THREE.MathUtils.clamp(
      this.lateralOffset + this.steer * delta * (2.5 + this.speed * 0.08),
      -9,
      9,
    );
    this.car.position.x = roadX + this.lateralOffset;
    this.car.rotation.z = -this.steer * 0.13;
    this.car.rotation.y = -this.steer * 0.08;
    this.wheels.forEach((wheel) => { wheel.rotation.x -= travel * 0.6; });

    for (const vehicle of this.traffic) {
      const relativeZ = vehicle.group.position.z + this.worldOffset;
      if (relativeZ > 5) vehicle.hit = false;
      if (!vehicle.hit && Math.abs(relativeZ) < 2.8 &&
          Math.abs(vehicle.group.position.x - this.car.position.x) < 2.05) {
        vehicle.hit = true;
        this.speed = Math.max(8, this.speed * 0.42);
        this.impactTimer = 1.1;
      }
    }

    const offRoad = Math.abs(this.lateralOffset) > ROAD_WIDTH * 0.43;
    this.impactTimer = Math.max(0, this.impactTimer - delta);
    if (offRoad) {
      this.speed = Math.max(12, this.speed - delta * 22);
      this.crashTimer = Math.min(1, this.crashTimer + delta);
      this.ui.message.textContent = "RALENTISSEMENT — RESTE SUR LA ROUTE";
      this.ui.message.classList.add("is-visible");
    } else {
      this.crashTimer = Math.max(0, this.crashTimer - delta * 2);
      if (this.impactTimer > 0) {
        this.ui.message.textContent = "IMPACT — ATTENTION AU TRAFIC";
        this.ui.message.classList.add("is-visible");
      } else if (this.crashTimer === 0) {
        this.ui.message.classList.remove("is-visible");
      }
    }

    const cameraTargetX = this.car.position.x * 0.45;
    this.camera.position.x += (cameraTargetX - this.camera.position.x) * Math.min(1, delta * 2.2);
    this.camera.lookAt(this.car.position.x * 0.55, 1.0, -17);
    this.car.position.y = Math.sin(this.distance * 0.08) * 0.025;

    this.ui.speed.textContent = Math.round(this.speed).toString();
    this.ui.distance.textContent = Math.floor(this.distance).toString();
    const wholeDistance = Math.floor(this.distance);
    if (wholeDistance > this.bestDistance) {
      this.bestDistance = wholeDistance;
      this.ui.best.textContent = wholeDistance.toString();
      if (wholeDistance % 10 === 0) this.writeBest();
    }
  }

  private resize(): void {
    const width = Math.max(1, this.root.clientWidth);
    const height = Math.max(1, this.root.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private togglePause = (): void => {
    if (this.paused) this.resume();
    else this.pause();
  };

  private exit = (): void => {
    this.dispose();
    window.dispatchEvent(new CustomEvent("game-exit"));
  };

  private readBest(): number {
    try {
      const value = Number(window.localStorage.getItem(`coastal-rush:${SAVE_KEY}`) ?? 0);
      return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
    } catch {
      return 0;
    }
  }

  private writeBest(): void {
    try {
      window.localStorage.setItem(`coastal-rush:${SAVE_KEY}`, Math.floor(this.bestDistance).toString());
    } catch {
      // The game remains playable when browser storage is unavailable.
    }
  }
}

