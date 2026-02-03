import React from 'react';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { CheckCircle, Clock, AlertCircle, Award, TrendingUp, Users } from 'lucide-react';

export interface BadgeConfig {
  id: string;
  label: string;
  status: 'earned' | 'pending' | 'progress';
  icon: React.ReactNode;
  description: string;
  color: 'default' | 'secondary' | 'success' | 'warning' | 'destructive';
}

interface CertificationBadgeProps {
  status: 'pending' | 'certified' | 'rejected';
  oxid?: string;
}

export function CertificationBadge({ status, oxid }: CertificationBadgeProps) {
  const config = {
    pending: {
      icon: <Clock className="h-4 w-4" />,
      label: 'Pending Certification',
      description: 'Your certification is under review by the Urban Track AI network',
      variant: 'secondary' as const,
    },
    certified: {
      icon: <CheckCircle className="h-4 w-4" />,
      label: 'Certified Expert',
      description: `Verified expert with OXID: ${oxid || 'N/A'}`,
      variant: 'default' as const,
    },
    rejected: {
      icon: <AlertCircle className="h-4 w-4" />,
      label: 'Certification Rejected',
      description: 'Please contact support to reapply',
      variant: 'destructive' as const,
    },
  };

  const current = config[status];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={current.variant} className="gap-1.5 cursor-help">
            {current.icon}
            {current.label}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>{current.description}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface ProjectValidationBadgeProps {
  status: 'pending' | 'validated' | 'rejected';
  successProbability?: 'low' | 'medium' | 'high';
}

export function ProjectValidationBadge({ status, successProbability }: ProjectValidationBadgeProps) {
  const config = {
    pending: {
      icon: <Clock className="h-4 w-4" />,
      label: 'Pending Validation',
      description: 'Project is pending validation by the platform',
      variant: 'secondary' as const,
    },
    validated: {
      icon: <CheckCircle className="h-4 w-4" />,
      label: 'Validated Project',
      description: `Project has been validated with ${successProbability || 'medium'} success probability`,
      variant: 'default' as const,
    },
    rejected: {
      icon: <AlertCircle className="h-4 w-4" />,
      label: 'Validation Failed',
      description: 'Project did not meet validation criteria',
      variant: 'destructive' as const,
    },
  };

  const current = config[status];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={current.variant} className="gap-1.5 cursor-help">
            {current.icon}
            {current.label}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>{current.description}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface PerformanceBadgeProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  threshold?: 'low' | 'medium' | 'high';
  tooltip: string;
}

export function PerformanceBadge({ label, value, icon, threshold = 'medium', tooltip }: PerformanceBadgeProps) {
  const variantMap = {
    low: 'secondary' as const,
    medium: 'default' as const,
    high: 'default' as const,
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={variantMap[threshold]} className="gap-1.5 cursor-help text-xs">
            {icon}
            <span>{label}:</span>
            <span className="font-bold">{value}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface AccreditationBadgesGridProps {
  badges: BadgeConfig[];
}

export function AccreditationBadgesGrid({ badges }: AccreditationBadgesGridProps) {
  const earnedBadges = badges.filter(b => b.status === 'earned');
  const pendingBadges = badges.filter(b => b.status === 'pending');
  const progressBadges = badges.filter(b => b.status === 'progress');

  return (
    <div className="space-y-4">
      {earnedBadges.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold mb-2">Earned Accreditations</h4>
          <div className="flex flex-wrap gap-2">
            {earnedBadges.map(badge => (
              <TooltipProvider key={badge.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="default" className="gap-1.5 cursor-help">
                      {badge.icon}
                      {badge.label}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>{badge.description}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
        </div>
      )}

      {pendingBadges.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold mb-2">In Progress</h4>
          <div className="flex flex-wrap gap-2">
            {pendingBadges.map(badge => (
              <TooltipProvider key={badge.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="secondary" className="gap-1.5 cursor-help">
                      {badge.icon}
                      {badge.label}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>{badge.description}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
        </div>
      )}

      {progressBadges.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold mb-2">Unlocking Soon</h4>
          <div className="flex flex-wrap gap-2">
            {progressBadges.map(badge => (
              <TooltipProvider key={badge.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="outline" className="gap-1.5 cursor-help opacity-60">
                      {badge.icon}
                      {badge.label}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>{badge.description}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Sample badge data generator
export function generateDefaultBadges(expertProfile: {
  certification_status?: string;
  completed_projects?: number;
  success_rate?: number;
  average_rating?: number;
}): BadgeConfig[] {
  const badges: BadgeConfig[] = [];

  // Certification badge
  if (expertProfile.certification_status === 'certified') {
    badges.push({
      id: 'cert',
      label: 'Certified Expert',
      status: 'earned',
      icon: <CheckCircle className="h-4 w-4" />,
      description: 'Verified and certified by Urban Track AI network',
      color: 'default',
    });
  } else if (expertProfile.certification_status === 'pending') {
    badges.push({
      id: 'cert-pending',
      label: 'Certification Pending',
      status: 'pending',
      icon: <Clock className="h-4 w-4" />,
      description: 'Awaiting network verification',
      color: 'secondary',
    });
  }

  // Performance badges
  const completed = expertProfile.completed_projects || 0;
  if (completed >= 5) {
    badges.push({
      id: 'veteran',
      label: 'Experienced Professional',
      status: 'earned',
      icon: <Award className="h-4 w-4" />,
      description: `Completed ${completed} projects successfully`,
      color: 'default',
    });
  } else if (completed >= 1) {
    badges.push({
      id: 'growing',
      label: 'Building Track Record',
      status: 'progress',
      icon: <TrendingUp className="h-4 w-4" />,
      description: `${5 - completed} more projects to unlock Experienced Professional badge`,
      color: 'secondary',
    });
  }

  // Rating badges
  const rating = expertProfile.average_rating || 0;
  if (rating >= 4.7) {
    badges.push({
      id: 'rated',
      label: 'Highly Rated',
      status: 'earned',
      icon: <Users className="h-4 w-4" />,
      description: `Average rating: ${rating.toFixed(1)}/5.0`,
      color: 'default',
    });
  } else if (rating >= 4.0) {
    badges.push({
      id: 'rated-progress',
      label: 'Strong Performer',
      status: 'progress',
      icon: <TrendingUp className="h-4 w-4" />,
      description: `Rating: ${rating.toFixed(1)}/5.0 - Strive for 4.7+ to unlock Highly Rated`,
      color: 'secondary',
    });
  }

  return badges;
}
