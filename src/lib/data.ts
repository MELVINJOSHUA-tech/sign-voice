import { supabase } from "./supabase";

export type Recognition = {
  id: string;
  word: string;
  confidence: number;
  created_at: string;
  session_id: string | null;
};

export type Sign = {
  id: string;
  word: string;
  category: string;
  description: string;
};

export async function fetchRecognitions(userId: string, limit?: number) {
  if (!supabase) throw new Error("Supabase is not configured.");
  let query = supabase.from("recognition_history").select("id,word,confidence,created_at,session_id")
    .eq("user_id", userId).order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Recognition[];
}

export async function fetchSigns() {
  if (!supabase) return starterSigns;
  const { data, error } = await supabase.from("sign_library")
    .select("id,word,category,description").order("word");
  if (error) throw error;
  return (data ?? []) as Sign[];
}

export async function createRecognitionSession(userId: string) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase.from("recognition_sessions")
    .insert({ user_id: userId }).select("id").single();
  if (error) throw error;
  return data.id as string;
}

export async function saveRecognition(userId: string, sessionId: string, word: string, confidence: number) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("recognition_history").insert({
    user_id: userId, session_id: sessionId, word, confidence,
  });
  if (error) throw error;
}

export async function finishRecognitionSession(sessionId: string, totalSigns: number) {
  if (!supabase) return;
  const { error } = await supabase.from("recognition_sessions")
    .update({ ended_at: new Date().toISOString(), total_signs: totalSigns }).eq("id", sessionId);
  if (error) throw error;
}

export async function clearRecognitions(userId: string) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("recognition_history").delete().eq("user_id", userId);
  if (error) throw error;
}

export const starterSigns: Sign[] = [
  ["Hello", "Greetings", "A friendly wave to start a conversation."],
  ["Thank you", "Greetings", "A simple way to express your gratitude."],
  ["Please", "Courtesy", "A polite request or expression of courtesy."],
  ["Yes", "Essentials", "An affirmative response."],
  ["No", "Essentials", "A clear negative response."],
  ["Help", "Essentials", "Ask someone nearby for assistance."],
  ["Love", "Feelings", "Share a feeling of love and care."],
  ["I", "People", "Refer to yourself in a conversation."],
  ["You", "People", "Refer to the person you are speaking with."],
  ["Sorry", "Feelings", "Offer an apology or show regret."],
  ["Good", "Feelings", "Share a positive reaction."],
  ["Water", "Everyday", "Ask for a drink of water."],
  ["Food", "Everyday", "Talk about a meal or something to eat."],
  ["More", "Everyday", "Ask for an additional amount."],
  ["Stop", "Everyday", "Ask someone to pause or stop."],
  ["Friend", "People", "Talk about a friend or companion."],
  ["Family", "People", "Refer to your family."],
  ["Happy", "Feelings", "Express that you feel happy."],
  ["Need", "Essentials", "Express a need or requirement."],
  ["Where", "Questions", "Ask where something or someone is."],
  ["What", "Questions", "Ask for information about something."],
  ["How", "Questions", "Ask about the way something is done."],
  ["Goodbye", "Greetings", "A warm sign-off at the end of a conversation."],
  ["Learn", "Everyday", "Talk about learning or gaining knowledge."],
].map(([word, category, description], index) => ({ id: `sign-${index + 1}`, word, category, description }));
