import { useMemo } from 'react';
import { qrSvgPath, type QrMatrix } from '../../core/qr.ts';

/**
 * Pure front-end SVG QR code. Always rendered as `#000` modules on `#fff` paper with a 4-module
 * quiet zone so phone cameras read it reliably on both light/dark screens and printed paper.
 */
export function QrCode({
  matrix,
  label,
  className,
  quiet = 4,
}: {
  matrix: QrMatrix;
  label: string;
  className?: string;
  quiet?: number;
}) {
  const path = useMemo(() => qrSvgPath(matrix, quiet), [matrix, quiet]);
  const dim = matrix.size + quiet * 2;
  return (
    <svg
      className={className ? `qr-svg ${className}` : 'qr-svg'}
      viewBox={`0 0 ${dim} ${dim}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={dim} height={dim} fill="#ffffff" />
      <path d={path} fill="#000000" />
    </svg>
  );
}
