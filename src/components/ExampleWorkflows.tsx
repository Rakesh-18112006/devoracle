"use client";

import { FolderTree, UserPlus, Database, TestTube } from "lucide-react";

// ============================================================================
// Types
// ============================================================================

interface Workflow {
  id: string;
  title: string;
  description: string;
  prompt: string;
  icon: React.ReactNode;
}

interface ExampleWorkflowsProps {
  onSelectWorkflow: (prompt: string) => void;
}

// ============================================================================
// Workflow Data
// ============================================================================

const workflows: Workflow[] = [
  {
    id: "quick-start",
    title: "Quick Start",
    description: "Explore project structure",
    prompt: "Show me the project structure",
    icon: <FolderTree className="h-5 w-5" />,
  },
  {
    id: "new-feature",
    title: "New Feature",
    description: "Build authentication",
    prompt: "Create a user authentication component",
    icon: <UserPlus className="h-5 w-5" />,
  },
  {
    id: "database-query",
    title: "Database Query",
    description: "View table schemas",
    prompt: "Show me all database tables and their schemas",
    icon: <Database className="h-5 w-5" />,
  },
  {
    id: "test-deploy",
    title: "Testing",
    description: "Check deployment options",
    prompt: "check whether node is installed or not",
    icon: <TestTube className="h-5 w-5" />,
  },
];

// ============================================================================
// Workflow Card Component
// ============================================================================

function WorkflowCard({
  workflow,
  onClick,
}: {
  workflow: Workflow;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex-shrink-0 w-48 p-4 rounded-xl
                 bg-slate-800/40 backdrop-blur-sm
                 border border-slate-700/50 hover:border-blue-500/50
                 transition-all duration-300 ease-out
                 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/10
                 hover:bg-slate-800/60
                 text-left"
    >
      {/* Icon */}
      <div
        className="flex items-center justify-center w-10 h-10 rounded-lg
                      bg-slate-700/50 text-blue-400 mb-3
                      group-hover:bg-blue-500/20 group-hover:text-blue-300
                      transition-colors duration-300"
      >
        {workflow.icon}
      </div>

      {/* Content */}
      <h3
        className="text-sm font-semibold text-white mb-1
                      group-hover:text-blue-100 transition-colors"
      >
        {workflow.title}
      </h3>
      <p
        className="text-xs text-slate-400
                      group-hover:text-slate-300 transition-colors"
      >
        {workflow.description}
      </p>
    </button>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export function ExampleWorkflows({ onSelectWorkflow }: ExampleWorkflowsProps) {
  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      {/* Title */}
      <div className="text-center mb-6">
        <h2 className="text-lg font-semibold text-white mb-1">
          What would you like to do?
        </h2>
        <p className="text-sm text-slate-400">
          Click a workflow to get started or type your own message
        </p>
      </div>

      {/* Scrollable Cards Container */}
      <div
        className="flex gap-4 overflow-x-auto pb-4 px-2
                      scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
      >
        {workflows.map((workflow) => (
          <WorkflowCard
            key={workflow.id}
            workflow={workflow}
            onClick={() => onSelectWorkflow(workflow.prompt)}
          />
        ))}
      </div>

      {/* Hint */}
      <p className="text-center text-xs text-slate-500 mt-4">
        Or explore more in the <span className="text-blue-400">View Demos</span>{" "}
        section
      </p>
    </div>
  );
}

export default ExampleWorkflows;
