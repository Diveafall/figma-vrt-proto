import { AnvilProvider } from '@servicetitan/anvil2';
import { VisualTestHarness } from './harness';
import { ExampleCard } from '../components/example-card';
import { RoleDetailsCard } from '../components/role-details-card';

// Component registry for dynamic loading
const components: Record<string, React.ComponentType> = {
  'example-card': () => (
    <ExampleCard
      title="Example Card"
      description="This is a sample card component for visual regression testing."
    />
  ),
  'role-details-card': () => (
    <RoleDetailsCard
      name="Admin"
      description="This role provides core administrative permissions for new Admins. It is intentionally limited and assigned only to a small, trusted group to ensure proper access control."
    />
  ),
};

export const HarnessApp = () => {
  const params = new URLSearchParams(window.location.search);
  const width = parseInt(params.get('width') || '400');
  const height = parseInt(params.get('height') || '300');
  const componentName = params.get('component') || 'example-card';

  const ComponentToRender = components[componentName];

  if (!ComponentToRender) {
    return (
      <div style={{ padding: 20, color: 'red' }}>
        Component "{componentName}" not found. Available: {Object.keys(components).join(', ')}
      </div>
    );
  }

  return (
    <AnvilProvider>
      <VisualTestHarness width={width} height={height}>
        <ComponentToRender />
      </VisualTestHarness>
    </AnvilProvider>
  );
};
