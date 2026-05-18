# Agent OS

A Cloudflare Workers-based system for running workflows and communicating with users via WebSocket connections, powered by Durable Objects for state management.

## Features

- WebSocket-based real-time communication
- Durable workflow state management
- Support for starting and stopping workflows
- Real-time workflow execution updates
- Multi-user support with broadcast capabilities

## Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Deploy to Cloudflare
pnpm depl
```

## Usage

Connect to a WebSocket endpoint:

```javascript
const ws = new WebSocket(`wss://your-worker.workers.dev/agent/${agentId}/websocket`);

// Listen for messages
ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  console.log('Received:', message);
});

// Start a workflow
ws.send(JSON.stringify({
  type: 'start_workflow',
  workflow: {
    steps: [
      {
        id: 'step1',
        // Add step configuration here
      }
    ]
  }
}));

// Stop a workflow
ws.send(JSON.stringify({
  type: 'stop_workflow',
  workflowId: 'workflow-uuid'
}));
```

## Message Types

### Incoming Messages

- `start_workflow`: Start a new workflow
- `stop_workflow`: Stop a running workflow

### Outgoing Messages

- `workflow_started`: Workflow has started
- `workflow_stopped`: Workflow has been stopped
- `workflow_completed`: Workflow has completed
- `step_started`: A workflow step has started
- `step_completed`: A workflow step has completed
- `step_failed`: A workflow step has failed
- `error`: An error occurred
