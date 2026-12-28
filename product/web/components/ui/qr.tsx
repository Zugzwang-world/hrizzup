import qrcode from 'qrcode-generator';

export type QrProps = {
  /** Where it leads. */
  to: string;
  /** What it is, for everybody who can't see it: "Mali's page". */
  label: string;
  /** In px. */
  size?: number;
};

/** A code to scan, as one crisp drawing with the quiet edge a camera needs. */
export function Qr({ to, label, size = 200 }: QrProps) {
  const code = qrcode(0, 'M');
  code.addData(to);
  code.make();
  const count = code.getModuleCount();
  let dots = '';
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) if (code.isDark(y, x)) dots += `M${x + 4} ${y + 4}h1v1h-1z`;
  }
  const all = count + 8;
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${all} ${all}`} width={size} height={size}>
      <path fill="#ffffff" d={`M0 0h${all}v${all}H0z`} />
      <path fill="#000000" shapeRendering="crispEdges" d={dots} />
    </svg>
  );
}
