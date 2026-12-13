export type SpringState = {
  position: number;
  velocity: number;
};

export function springStep(
  state: SpringState,
  target: number,
  deltaSeconds: number,
  stiffness = 180,
  damping = 22,
): SpringState {
  const force = (target - state.position) * stiffness;
  const dampingForce = state.velocity * damping;
  const acceleration = force - dampingForce;
  const velocity = state.velocity + acceleration * deltaSeconds;
  const position = state.position + velocity * deltaSeconds;

  return { position, velocity };
}
