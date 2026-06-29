import { supabase } from './supabase';
import { ResumeData } from '../types';

export const saveResume = async (userId: string, resumeData: ResumeData) => {
  try {
    // Validate required fields
    if (!resumeData.basics?.name || resumeData.basics.name.length < 2) {
      return { 
        error: 'Bad Request', 
        message: 'Name is required (minimum 2 characters)' 
      };
    }
    
    if (!resumeData.basics?.email) {
      return { 
        error: 'Bad Request', 
        message: 'Email is required' 
      };
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resumeData.basics.email)) {
      return { 
        error: 'Bad Request', 
        message: 'Invalid email format' 
      };
    }
    
    // Check if resume exists
    const { data: existing } = await supabase
      .from('resumes')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();
    
    if (existing) {
      // Update existing resume
      const { data, error } = await supabase
        .from('resumes')
        .update({
          data: resumeData as any,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);
      
      if (error) throw error;
      return { success: true, resumeId: existing.id };
    } else {
      // Insert new resume
      const { data, error } = await supabase
        .from('resumes')
        .insert({
          user_id: userId,
          title: 'My Resume',
          template_id: 'classic',
          data: resumeData as any,
        })
        .select('id')
        .single();
      
      if (error) throw error;
      return { success: true, resumeId: data.id };
    }
  } catch (error: any) {
    console.error('Error saving resume:', error);
    return { error: 'Failed to save resume', message: error.message };
  }
};

export const loadResume = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error loading resume:', error);
    return null;
  }
};

export const getUserResumes = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching resumes:', error);
    return [];
  }
};

export const deleteResume = async (resumeId: string, userId: string) => {
  try {
    const { error } = await supabase
      .from('resumes')
      .delete()
      .eq('id', resumeId)
      .eq('user_id', userId);
    
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error deleting resume:', error);
    return { error: 'Failed to delete resume' };
  }
};
