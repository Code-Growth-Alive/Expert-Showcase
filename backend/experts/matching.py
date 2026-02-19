"""
Utility functions for expert matching and suggestions
"""
from typing import List, Dict
from django.db.models import Q
from experts.models import Expert


def calculate_skill_match_score(expert_skills: List[str], required_skills: List[str]) -> float:
    """
    Calculate the match score between expert skills and required skills.
    Returns a score between 0 and 1.
    
    Args:
        expert_skills: List of skills the expert has
        required_skills: List of skills required for the job
        
    Returns:
        float: Match score (0.0 to 1.0)
    """
    if not required_skills:
        return 0.5  # Neutral score if no skills required
    
    if not expert_skills:
        return 0.0
    
    # Normalize skills to lowercase for comparison
    expert_skills_lower = [skill.lower().strip() for skill in expert_skills]
    required_skills_lower = [skill.lower().strip() for skill in required_skills]
    
    # Count matching skills
    matching_skills = sum(1 for req_skill in required_skills_lower 
                         if req_skill in expert_skills_lower)
    
    # Calculate percentage match
    match_score = matching_skills / len(required_skills_lower)
    
    return match_score


def suggest_experts_for_job(required_skills: List[str], limit: int = 10, 
                           min_score: float = 0.3) -> List[Dict]:
    """
    Suggest experts based on required skills and availability.
    
    Args:
        required_skills: List of skills required for the job
        limit: Maximum number of experts to return
        min_score: Minimum match score (0.0 to 1.0) to include expert
        
    Returns:
        List of dicts with expert info and match score, sorted by score
    """
    # Get available and certified experts
    available_experts = Expert.objects.filter(
        availability_status='available',
        certification_status='certified'
    ).select_related('user')
    
    expert_matches = []
    
    for expert in available_experts:
        # Calculate match score
        score = calculate_skill_match_score(expert.skills, required_skills)
        
        # Only include if score meets threshold
        if score >= min_score:
            # Find matching skills
            expert_skills_lower = [s.lower().strip() for s in expert.skills]
            required_skills_lower = [s.lower().strip() for s in required_skills]
            matching_skills = [skill for skill in expert.skills 
                             if skill.lower().strip() in required_skills_lower]
            
            expert_matches.append({
                'expert': expert,
                'match_score': score,
                'match_percentage': int(score * 100),
                'matching_skills': matching_skills,
                'missing_skills': [skill for skill in required_skills 
                                  if skill.lower().strip() not in expert_skills_lower],
                'oxid': expert.oxid,
                'name': expert.name,
                'title': expert.title,
                'avatar': expert.avatar_display,
                'location': expert.location,
                'hourly_rate': expert.hourly_rate,
                'daily_rate': expert.daily_rate,
            })
    
    # Sort by match score (highest first)
    expert_matches.sort(key=lambda x: x['match_score'], reverse=True)
    
    # Return top matches
    return expert_matches[:limit]


def search_experts(query: str = '', skills: List[str] = None, 
                  location: str = '', availability: str = None) -> List[Expert]:
    """
    Search for experts with various filters.
    This function allows anonymous users to search.
    
    Args:
        query: General search query (searches in name, title, bio)
        skills: List of required skills
        location: Location filter
        availability: Availability status filter
        
    Returns:
        QuerySet of matching experts
    """
    experts = Expert.objects.filter(certification_status='certified')
    
    # Text search in name, title, and bio
    if query:
        experts = experts.filter(
            Q(name__icontains=query) |
            Q(title__icontains=query) |
            Q(bio__icontains=query)
        )
    
    # Location filter
    if location:
        experts = experts.filter(location__icontains=location)
    
    # Availability filter
    if availability:
        experts = experts.filter(availability_status=availability)
    
    # Skills filter - check if any required skill is in expert's skills
    if skills:
        # For JSONField, we need to check if any of the required skills are present
        from django.db.models import Q
        skill_query = Q()
        for skill in skills:
            skill_query |= Q(skills__icontains=skill)
        experts = experts.filter(skill_query)
    
    return experts.distinct()


def get_expert_recommendations(expert_id: int, limit: int = 5) -> List[Expert]:
    """
    Get expert recommendations based on similar skills.
    Useful for "Similar Experts" feature.
    
    Args:
        expert_id: ID of the current expert
        limit: Maximum number of recommendations
        
    Returns:
        List of similar experts
    """
    try:
        current_expert = Expert.objects.get(id=expert_id, certification_status='certified')
    except Expert.DoesNotExist:
        return []
    
    if not current_expert.skills:
        return Expert.objects.filter(
            certification_status='certified'
        ).exclude(id=expert_id)[:limit]
    
    # Find experts with similar skills
    similar_experts = []
    all_experts = Expert.objects.filter(
        certification_status='certified'
    ).exclude(id=expert_id)
    
    for expert in all_experts:
        score = calculate_skill_match_score(expert.skills, current_expert.skills)
        if score > 0:
            similar_experts.append({
                'expert': expert,
                'similarity_score': score
            })
    
    # Sort by similarity
    similar_experts.sort(key=lambda x: x['similarity_score'], reverse=True)
    
    return [item['expert'] for item in similar_experts[:limit]]
