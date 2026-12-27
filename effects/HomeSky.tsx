import { PortalFieldCollection } from "./src/shaders/portal-field/PortalFieldCollection";
export function HomeSky() {
  return (
    <div className="shader-frame">
      <PortalFieldCollection variant="cloud-field" hue={0} saturation={1.00} brightness={1.00} />
    </div>
  );
}
