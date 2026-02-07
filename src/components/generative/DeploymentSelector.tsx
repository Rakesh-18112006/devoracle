"use client";

import { useState } from "react";
import {
  Rocket,
  Cloud,
  Globe,
  Server,
  CheckCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

interface DeploymentPlatform {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  features: string[];
  recommended?: boolean;
}

export interface DeploymentSelectorProps {
  projectName?: string;
  projectType?: string;
  onSelect?: (platform: string) => void;
}

// ============================================================================
// Platform Data
// ============================================================================

const PLATFORMS: DeploymentPlatform[] = [
  {
    id: "vercel",
    name: "Vercel",
    description: "Best for Next.js apps. Zero-config deployments.",
    icon: <span className="text-2xl">▲</span>,
    color: "from-black to-gray-800",
    features: [
      "Automatic HTTPS",
      "Edge Functions",
      "Analytics",
      "Preview Deployments",
    ],
    recommended: true,
  },
  {
    id: "netlify",
    name: "Netlify",
    description: "Great for static sites and JAMstack apps.",
    icon: <Globe className="h-6 w-6" />,
    color: "from-teal-500 to-teal-700",
    features: ["Form Handling", "Split Testing", "Functions", "Identity"],
  },
  {
    id: "railway",
    name: "Railway",
    description: "Simple infrastructure for full-stack apps.",
    icon: <Server className="h-6 w-6" />,
    color: "from-purple-500 to-purple-700",
    features: ["Databases", "Cron Jobs", "Private Networking", "Auto-scaling"],
  },
  {
    id: "aws",
    name: "AWS Amplify",
    description: "Enterprise-grade hosting with AWS services.",
    icon: <Cloud className="h-6 w-6" />,
    color: "from-orange-500 to-orange-700",
    features: ["CI/CD", "Custom Domains", "Backend APIs", "Authentication"],
  },
  {
    id: "docker",
    name: "Docker / Self-host",
    description: "Full control with containerized deployment.",
    icon: <Server className="h-6 w-6" />,
    color: "from-blue-500 to-blue-700",
    features: [
      "Full Control",
      "Any Cloud",
      "Custom Config",
      "No Vendor Lock-in",
    ],
  },
];

// ============================================================================
// PlatformCard Component
// ============================================================================

function PlatformCard({
  platform,
  selected,
  onSelect,
}: {
  platform: DeploymentPlatform;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`relative w-full text-left p-4 rounded-xl border-2 transition-all duration-200
        ${
          selected
            ? "border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/20"
            : "border-slate-700 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800"
        }`}
    >
      {/* Recommended Badge */}
      {platform.recommended && (
        <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-green-500 text-white text-xs font-bold rounded-full">
          Recommended
        </span>
      )}

      {/* Selected Checkmark */}
      {selected && (
        <CheckCircle className="absolute top-3 right-3 h-5 w-5 text-blue-400" />
      )}

      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className={`p-2.5 rounded-lg bg-gradient-to-br ${platform.color} text-white`}
        >
          {platform.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold">{platform.name}</h3>
          <p className="text-slate-400 text-sm mt-0.5">
            {platform.description}
          </p>

          {/* Features */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {platform.features.slice(0, 3).map((feature) => (
              <span
                key={feature}
                className="px-2 py-0.5 bg-slate-700/50 text-slate-300 text-xs rounded"
              >
                {feature}
              </span>
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}

// ============================================================================
// DeploymentSelector Component
// ============================================================================

export function DeploymentSelector({
  projectName = "My Project",
  projectType = "Next.js",
  onSelect,
}: DeploymentSelectorProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);

  const handleDeploy = () => {
    if (!selectedPlatform) return;
    setIsDeploying(true);

    // Call the onSelect callback if provided
    if (onSelect) {
      onSelect(selectedPlatform);
    }

    // Simulate deployment initiation
    setTimeout(() => {
      setIsDeploying(false);
      // Open deployment guide/docs
      const urls: Record<string, string> = {
        vercel: "https://vercel.com/new",
        netlify: "https://app.netlify.com/start",
        railway: "https://railway.app/new",
        aws: "https://console.aws.amazon.com/amplify",
        docker: "https://docs.docker.com/get-started/",
      };
      window.open(urls[selectedPlatform], "_blank");
    }, 1500);
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-900">
        <div className="p-2 bg-blue-500/20 rounded-lg">
          <Rocket className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h2 className="text-white font-semibold">Deploy {projectName}</h2>
          <p className="text-slate-400 text-sm">
            Choose a platform to deploy your {projectType} project
          </p>
        </div>
      </div>

      {/* Platform Grid */}
      <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
        {PLATFORMS.map((platform) => (
          <PlatformCard
            key={platform.id}
            platform={platform}
            selected={selectedPlatform === platform.id}
            onSelect={() => setSelectedPlatform(platform.id)}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-4 border-t border-slate-700 bg-slate-800/50">
        <p className="text-slate-500 text-sm">
          {selectedPlatform
            ? `Ready to deploy to ${PLATFORMS.find((p) => p.id === selectedPlatform)?.name}`
            : "Select a deployment platform"}
        </p>

        <button
          onClick={handleDeploy}
          disabled={!selectedPlatform || isDeploying}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all
            ${
              selectedPlatform && !isDeploying
                ? "bg-blue-600 hover:bg-blue-500 text-white"
                : "bg-slate-700 text-slate-400 cursor-not-allowed"
            }`}
        >
          {isDeploying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Deploying...</span>
            </>
          ) : (
            <>
              <ExternalLink className="h-4 w-4" />
              <span>Deploy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default DeploymentSelector;
