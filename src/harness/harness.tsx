interface HarnessProps {
  width: number;
  height: number;
  children: React.ReactNode;
}

export const VisualTestHarness = ({ width, height, children }: HarnessProps) => (
  <div
    style={{
      width,
      height,
      overflow: 'hidden',
      background: '#FFFFFF',
      position: 'relative',
    }}
  >
    {children}
  </div>
);
