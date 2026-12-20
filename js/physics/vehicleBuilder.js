/* Shared Matter.js Vehicle Builder (spring suspension, chassis mass, torque & crash sensor) */

export function createVehicle(Matter, type, startX, startY) {
  const { Bodies, Body, Composite, Constraint } = Matter;
  const group = Body.nextGroup(true);

  if (type === "bike") {
    const chassis = Bodies.rectangle(startX, startY, 56, 16, {
      collisionFilter: { group },
      density: 0.0022,
      friction: 0.5,
      restitution: 0.08,
      label: "chassis",
    });

    const wheelBack = Bodies.circle(startX - 24, startY + 22, 14, {
      collisionFilter: { group },
      density: 0.0032,
      friction: 1.0,
      frictionStatic: 1.4,
      restitution: 0.1,
      label: "wheel",
    });
    const wheelFront = Bodies.circle(startX + 24, startY + 22, 14, {
      collisionFilter: { group },
      density: 0.0032,
      friction: 1.0,
      frictionStatic: 1.4,
      restitution: 0.1,
      label: "wheel",
    });

    // Rider head sensor for flip-landing crash detection
    const headSensor = Bodies.circle(startX - 4, startY - 30, 10, {
      collisionFilter: { group },
      isSensor: true,
      density: 0.0001,
      label: "headSensor",
    });

    const suspBack = Constraint.create({
      bodyA: chassis,
      pointA: { x: -24, y: 6 },
      bodyB: wheelBack,
      length: 18,
      stiffness: 0.32,
      damping: 0.18,
    });
    const suspFront = Constraint.create({
      bodyA: chassis,
      pointA: { x: 24, y: 6 },
      bodyB: wheelFront,
      length: 18,
      stiffness: 0.32,
      damping: 0.18,
    });
    const headMount = Constraint.create({
      bodyA: chassis,
      pointA: { x: -4, y: -28 },
      bodyB: headSensor,
      length: 0,
      stiffness: 0.9,
      damping: 0.3,
    });

    const composite = Composite.create({ label: "bike" });
    Composite.add(composite, [chassis, wheelBack, wheelFront, headSensor, suspBack, suspFront, headMount]);

    return {
      type: "bike",
      composite,
      chassis,
      wheelBack,
      wheelFront,
      crashSensor: headSensor,
      wheelRadius: 14,
      maxAngularSpeed: 0.42,
      torque: 0.16,
      leanTorque: 0.0042,
    };
  }

  // Default: 4-wheel feel rally car / SUV
  const chassis = Bodies.rectangle(startX, startY, 84, 24, {
    collisionFilter: { group },
    density: 0.003,
    friction: 0.55,
    restitution: 0.05,
    label: "chassis",
  });

  const wheelBack = Bodies.circle(startX - 29, startY + 24, 15.5, {
    collisionFilter: { group },
    density: 0.0042,
    friction: 1.0,
    frictionStatic: 1.6,
    restitution: 0.06,
    label: "wheel",
  });
  const wheelFront = Bodies.circle(startX + 29, startY + 24, 15.5, {
    collisionFilter: { group },
    density: 0.0042,
    friction: 1.0,
    frictionStatic: 1.6,
    restitution: 0.06,
    label: "wheel",
  });

  const roofSensor = Bodies.rectangle(startX, startY - 22, 46, 12, {
    collisionFilter: { group },
    isSensor: true,
    density: 0.0001,
    label: "roofSensor",
  });

  const suspBack = Constraint.create({
    bodyA: chassis,
    pointA: { x: -29, y: 10 },
    bodyB: wheelBack,
    length: 16,
    stiffness: 0.42,
    damping: 0.22,
  });
  const suspFront = Constraint.create({
    bodyA: chassis,
    pointA: { x: 29, y: 10 },
    bodyB: wheelFront,
    length: 16,
    stiffness: 0.42,
    damping: 0.22,
  });
  const roofMount = Constraint.create({
    bodyA: chassis,
    pointA: { x: 0, y: -22 },
    bodyB: roofSensor,
    length: 0,
    stiffness: 0.9,
    damping: 0.3,
  });

  const composite = Composite.create({ label: "car" });
  Composite.add(composite, [chassis, wheelBack, wheelFront, roofSensor, suspBack, suspFront, roofMount]);

  return {
    type: "car",
    composite,
    chassis,
    wheelBack,
    wheelFront,
    crashSensor: roofSensor,
    wheelRadius: 15.5,
    maxAngularSpeed: 0.38,
    torque: 0.2,
    leanTorque: 0.0026,
  };
}
