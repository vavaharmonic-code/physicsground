/* Shared Matter.js Vehicle Builder (triangulated dual-constraint suspension, chassis mass, torque & crash sensor) */

export function createVehicle(Matter, type, startX, startY) {
  const { Bodies, Body, Composite, Constraint } = Matter;
  const group = Body.nextGroup(true);

  if (type === "bike") {
    const wheelR = 14;
    const wbHalf = 25;
    const dropY = 20;

    const chassis = Bodies.rectangle(startX, startY, 54, 15, {
      collisionFilter: { group },
      density: 0.0024,
      friction: 0.45,
      frictionAir: 0.006,
      restitution: 0.05,
      label: "chassis",
    });

    const wheelBack = Bodies.circle(startX - wbHalf, startY + dropY, wheelR, {
      collisionFilter: { group },
      density: 0.0042,
      friction: 1.0,
      frictionStatic: 1.8,
      frictionAir: 0.005,
      restitution: 0.06,
      label: "wheel",
    });
    const wheelFront = Bodies.circle(startX + wbHalf, startY + dropY, wheelR, {
      collisionFilter: { group },
      density: 0.0042,
      friction: 1.0,
      frictionStatic: 1.8,
      frictionAir: 0.005,
      restitution: 0.06,
      label: "wheel",
    });

    // Rider head sensor positioned cleanly above torso for flip-landing crash detection
    const headSensor = Bodies.circle(startX - 3, startY - 30, 9.5, {
      collisionFilter: { group },
      isSensor: true,
      density: 0.0001,
      label: "headSensor",
    });

    // Triangulated dual-constraint suspension prevents wheels from ever collapsing into the frame!
    const diagLen = Math.hypot(wbHalf, dropY - 4);
    const suspBackV = Constraint.create({
      bodyA: chassis,
      pointA: { x: -wbHalf, y: 4 },
      bodyB: wheelBack,
      length: dropY - 4,
      stiffness: 0.72,
      damping: 0.28,
    });
    const suspBackD = Constraint.create({
      bodyA: chassis,
      pointA: { x: 0, y: 4 },
      bodyB: wheelBack,
      length: diagLen,
      stiffness: 0.88,
      damping: 0.28,
    });
    const suspFrontV = Constraint.create({
      bodyA: chassis,
      pointA: { x: wbHalf, y: 4 },
      bodyB: wheelFront,
      length: dropY - 4,
      stiffness: 0.72,
      damping: 0.28,
    });
    const suspFrontD = Constraint.create({
      bodyA: chassis,
      pointA: { x: 0, y: 4 },
      bodyB: wheelFront,
      length: diagLen,
      stiffness: 0.88,
      damping: 0.28,
    });
    const headMount = Constraint.create({
      bodyA: chassis,
      pointA: { x: -3, y: -30 },
      bodyB: headSensor,
      length: 0,
      stiffness: 0.95,
      damping: 0.35,
    });

    const composite = Composite.create({ label: "bike" });
    Composite.add(composite, [
      chassis, wheelBack, wheelFront, headSensor,
      suspBackV, suspBackD, suspFrontV, suspFrontD, headMount,
    ]);

    return {
      type: "bike",
      composite,
      chassis,
      wheelBack,
      wheelFront,
      crashSensor: headSensor,
      wheelRadius: wheelR,
      maxAngularSpeed: 0.56,
      torque: 0.22,
      leanTorque: 0.005,
    };
  }

  // Default: 4-wheel feel rally car / SUV with triangulated suspension
  const wheelR = 15.5;
  const wbHalf = 29;
  const dropY = 23;

  const chassis = Bodies.rectangle(startX, startY, 84, 24, {
    collisionFilter: { group },
    density: 0.003,
    friction: 0.5,
    frictionAir: 0.006,
    restitution: 0.04,
    label: "chassis",
  });

  const wheelBack = Bodies.circle(startX - wbHalf, startY + dropY, wheelR, {
    collisionFilter: { group },
    density: 0.0046,
    friction: 1.0,
    frictionStatic: 1.8,
    frictionAir: 0.005,
    restitution: 0.05,
    label: "wheel",
  });
  const wheelFront = Bodies.circle(startX + wbHalf, startY + dropY, wheelR, {
    collisionFilter: { group },
    density: 0.0046,
    friction: 1.0,
    frictionStatic: 1.8,
    frictionAir: 0.005,
    restitution: 0.05,
    label: "wheel",
  });

  const roofSensor = Bodies.rectangle(startX, startY - 22, 46, 12, {
    collisionFilter: { group },
    isSensor: true,
    density: 0.0001,
    label: "roofSensor",
  });

  const carDiag = Math.hypot(wbHalf, dropY - 8);
  const suspBackV = Constraint.create({
    bodyA: chassis,
    pointA: { x: -wbHalf, y: 8 },
    bodyB: wheelBack,
    length: dropY - 8,
    stiffness: 0.72,
    damping: 0.28,
  });
  const suspBackD = Constraint.create({
    bodyA: chassis,
    pointA: { x: 0, y: 8 },
    bodyB: wheelBack,
    length: carDiag,
    stiffness: 0.88,
    damping: 0.28,
  });
  const suspFrontV = Constraint.create({
    bodyA: chassis,
    pointA: { x: wbHalf, y: 8 },
    bodyB: wheelFront,
    length: dropY - 8,
    stiffness: 0.72,
    damping: 0.28,
  });
  const suspFrontD = Constraint.create({
    bodyA: chassis,
    pointA: { x: 0, y: 8 },
    bodyB: wheelFront,
    length: carDiag,
    stiffness: 0.88,
    damping: 0.28,
  });
  const roofMount = Constraint.create({
    bodyA: chassis,
    pointA: { x: 0, y: -22 },
    bodyB: roofSensor,
    length: 0,
    stiffness: 0.95,
    damping: 0.35,
  });

  const composite = Composite.create({ label: "car" });
  Composite.add(composite, [
    chassis, wheelBack, wheelFront, roofSensor,
    suspBackV, suspBackD, suspFrontV, suspFrontD, roofMount,
  ]);

  return {
    type: "car",
    composite,
    chassis,
    wheelBack,
    wheelFront,
    crashSensor: roofSensor,
    wheelRadius: wheelR,
    maxAngularSpeed: 0.48,
    torque: 0.24,
    leanTorque: 0.0028,
  };
}
