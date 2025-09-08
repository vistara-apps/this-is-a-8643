import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

let openai = null;

if (apiKey) {
  openai = new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true // Note: In production, API calls should go through your backend
  });
} else {
  console.warn('OpenAI API key not found. AI features will use mock responses.');
}

/**
 * Summarize a conversation using OpenAI
 * @param {Array} messages - Array of message objects
 * @param {Object} options - Summarization options
 * @returns {Promise<string>} - Summary text
 */
export const summarizeConversation = async (messages, options = {}) => {
  if (!openai) {
    // Mock response when API key is not available
    return "This is a mock summary. The conversation covered various topics including project updates, collaboration opportunities, and general discussion.";
  }

  try {
    const {
      maxLength = 150,
      style = 'concise', // 'concise', 'detailed', 'bullet-points'
      includeKeyTopics = true
    } = options;

    // Prepare conversation text
    const conversationText = messages
      .map(msg => `${msg.sender?.username || 'User'}: ${msg.content}`)
      .join('\n');

    // Create appropriate prompt based on style
    let prompt = '';
    
    switch (style) {
      case 'bullet-points':
        prompt = `Summarize the following conversation in bullet points, highlighting key topics and decisions:\n\n${conversationText}\n\nSummary:`;
        break;
      case 'detailed':
        prompt = `Provide a detailed summary of the following conversation, including context, main topics discussed, and any conclusions reached:\n\n${conversationText}\n\nDetailed Summary:`;
        break;
      default: // concise
        prompt = `Provide a concise summary of the following conversation in ${maxLength} characters or less:\n\n${conversationText}\n\nSummary:`;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that summarizes conversations clearly and concisely. Focus on the main topics, key decisions, and important information shared."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: Math.min(Math.floor(maxLength / 3), 150),
      temperature: 0.3,
    });

    return completion.choices[0]?.message?.content || "Unable to generate summary.";
  } catch (error) {
    console.error('Error summarizing conversation:', error);
    return "Error generating summary. Please try again.";
  }
};

/**
 * Generate interest-based content suggestions
 * @param {Array} userInterests - User's interests
 * @param {Array} recentMessages - Recent messages for context
 * @returns {Promise<Array>} - Array of content suggestions
 */
export const generateContentSuggestions = async (userInterests, recentMessages = []) => {
  if (!openai) {
    // Mock suggestions when API key is not available
    return [
      "Check out the latest developments in AI technology",
      "Join a discussion about sustainable design practices",
      "Explore new startup funding opportunities",
      "Connect with other developers in your area"
    ];
  }

  try {
    const interestsText = userInterests.join(', ');
    const recentContext = recentMessages.length > 0 
      ? `Recent conversation topics: ${recentMessages.slice(-5).map(msg => msg.content).join('; ')}`
      : '';

    const prompt = `Based on these interests: ${interestsText}
    ${recentContext}
    
    Generate 4 engaging content suggestions or conversation starters that would be relevant to someone with these interests. Make them specific and actionable.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that generates engaging content suggestions based on user interests. Make suggestions specific, actionable, and relevant to current trends."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    const response = completion.choices[0]?.message?.content || "";
    
    // Parse the response into an array of suggestions
    return response
      .split('\n')
      .filter(line => line.trim())
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
      .filter(suggestion => suggestion.length > 0)
      .slice(0, 4);
  } catch (error) {
    console.error('Error generating content suggestions:', error);
    return [
      "Explore trending topics in your field",
      "Connect with like-minded individuals",
      "Share your latest project updates",
      "Join relevant community discussions"
    ];
  }
};

/**
 * Moderate message content for safety
 * @param {string} content - Message content to moderate
 * @returns {Promise<Object>} - Moderation result
 */
export const moderateContent = async (content) => {
  if (!openai) {
    // Mock moderation result when API key is not available
    return {
      flagged: false,
      categories: {},
      category_scores: {},
      safe: true
    };
  }

  try {
    const moderation = await openai.moderations.create({
      input: content,
    });

    const result = moderation.results[0];
    
    return {
      flagged: result.flagged,
      categories: result.categories,
      category_scores: result.category_scores,
      safe: !result.flagged
    };
  } catch (error) {
    console.error('Error moderating content:', error);
    return {
      flagged: false,
      categories: {},
      category_scores: {},
      safe: true,
      error: error.message
    };
  }
};

/**
 * Generate smart reply suggestions
 * @param {Array} conversationHistory - Recent messages in the conversation
 * @param {Object} userContext - User's interests and context
 * @returns {Promise<Array>} - Array of suggested replies
 */
export const generateSmartReplies = async (conversationHistory, userContext = {}) => {
  if (!openai) {
    // Mock replies when API key is not available
    return [
      "That's interesting!",
      "Tell me more about that",
      "I agree with your point"
    ];
  }

  try {
    const recentMessages = conversationHistory.slice(-5);
    const conversationText = recentMessages
      .map(msg => `${msg.sender?.username || 'User'}: ${msg.content}`)
      .join('\n');

    const lastMessage = recentMessages[recentMessages.length - 1];
    
    const prompt = `Based on this conversation:
    ${conversationText}
    
    Generate 3 natural, contextually appropriate reply suggestions for the last message: "${lastMessage?.content}"
    
    Make the replies conversational, engaging, and appropriate for a social messaging app. Keep them under 50 characters each.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that generates natural, conversational reply suggestions. Keep replies short, engaging, and contextually appropriate."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 100,
      temperature: 0.8,
    });

    const response = completion.choices[0]?.message?.content || "";
    
    // Parse the response into an array of replies
    return response
      .split('\n')
      .filter(line => line.trim())
      .map(line => line.replace(/^\d+\.\s*/, '').replace(/^["']|["']$/g, '').trim())
      .filter(reply => reply.length > 0 && reply.length <= 50)
      .slice(0, 3);
  } catch (error) {
    console.error('Error generating smart replies:', error);
    return [
      "That's great!",
      "Interesting point",
      "Thanks for sharing"
    ];
  }
};

export default {
  summarizeConversation,
  generateContentSuggestions,
  moderateContent,
  generateSmartReplies
};
