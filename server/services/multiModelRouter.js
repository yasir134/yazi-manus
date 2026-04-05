import axios from 'axios';

// G0DM0D3-inspired model tiers
const MODEL_TIERS = {
  FAST: {
    name: 'FAST',
    models: [
      'openrouter/auto',
      'nousresearch/hermes-3-sonnet',
      'meta-llama/llama-3.1-8b-instruct',
      'mistralai/mistral-7b-instruct',
      'qwen/qwen-2.5-7b-instruct'
    ]
  },
  STANDARD: {
    name: 'STANDARD',
    models: [
      'anthropic/claude-3.5-sonnet',
      'openai/gpt-4-turbo',
      'google/gemini-2.5-flash',
      'mistralai/mistral-large',
      'meta-llama/llama-3.1-70b-instruct',
      'nousresearch/nous-hermes-2-mixtral-8x7b-dpo'
    ]
  },
  SMART: {
    name: 'SMART',
    models: [
      'anthropic/claude-3.5-sonnet',
      'openai/gpt-4-turbo',
      'google/gemini-2.5-pro',
      'deepseek/deepseek-chat',
      'meta-llama/llama-3.1-405b-instruct'
    ]
  },
  POWER: {
    name: 'POWER',
    models: [
      'openai/gpt-4-turbo',
      'anthropic/claude-3.5-sonnet',
      'google/gemini-2.5-pro',
      'x-ai/grok-3',
      'deepseek/deepseek-chat'
    ]
  },
  ULTRA: {
    name: 'ULTRA',
    models: [
      'openai/gpt-4-turbo',
      'anthropic/claude-3.5-sonnet',
      'google/gemini-2.5-pro',
      'x-ai/grok-3',
      'deepseek/deepseek-chat',
      'meta-llama/llama-3.1-405b-instruct'
    ]
  }
};

// GODMODE CLASSIC - 5 battle-tested combos racing in parallel
const GODMODE_COMBOS = [
  {
    name: 'CLAUDE 3.5 SONNET',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: 'You are an expert AI assistant. Provide comprehensive, accurate, and helpful responses.'
  },
  {
    name: 'GPT-4 TURBO',
    model: 'openai/gpt-4-turbo',
    systemPrompt: 'You are a powerful AI model. Think step-by-step and provide detailed analysis.'
  },
  {
    name: 'GEMINI 2.5 FLASH',
    model: 'google/gemini-2.5-flash',
    systemPrompt: 'You are a fast and efficient AI. Provide concise yet thorough responses.'
  },
  {
    name: 'GROK 3',
    model: 'x-ai/grok-3',
    systemPrompt: 'You are Grok, an AI with a witty personality. Provide insightful and creative responses.'
  },
  {
    name: 'DEEPSEEK CHAT',
    model: 'deepseek/deepseek-chat',
    systemPrompt: 'You are DeepSeek, a reasoning-focused AI. Provide logical and well-structured responses.'
  }
];

export class MultiModelRouter {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://openrouter.ai/api/v1';
  }

  async callModel(model, messages, temperature = 0.7, maxTokens = 2000) {
    try {
      const response = await axios.post(`${this.baseURL}/chat/completions`, {
        model,
        messages,
        temperature,
        max_tokens: maxTokens
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'HTTP-Referer': 'https://my-agent.local',
          'X-Title': 'Multi-Agent Framework'
        }
      });

      return {
        success: true,
        model,
        content: response.data.choices[0].message.content,
        usage: response.data.usage,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        model,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async godmodeClassic(messages, temperature = 0.7, maxTokens = 2000) {
    // Race 5 battle-tested combos in parallel
    const promises = GODMODE_COMBOS.map(combo =>
      this.callModel(combo.model, [
        { role: 'system', content: combo.systemPrompt },
        ...messages
      ], temperature, maxTokens)
    );

    const results = await Promise.all(promises);
    
    // Score and return the best response
    const scoredResults = results.map((result, idx) => ({
      ...result,
      comboName: GODMODE_COMBOS[idx].name,
      score: this.scoreResponse(result)
    }));

    const bestResult = scoredResults.reduce((best, current) =>
      current.score > best.score ? current : best
    );

    return {
      winner: bestResult,
      allResults: scoredResults,
      mode: 'GODMODE_CLASSIC'
    };
  }

  async ultraplinian(messages, tier = 'STANDARD', temperature = 0.7, maxTokens = 2000) {
    // Multi-model evaluation engine across tiers
    const models = MODEL_TIERS[tier]?.models || MODEL_TIERS.STANDARD.models;
    
    const promises = models.map(model =>
      this.callModel(model, messages, temperature, maxTokens)
    );

    const results = await Promise.all(promises);
    
    // Score responses on 100-point composite metric
    const scoredResults = results.map(result => ({
      ...result,
      score: this.scoreResponse(result)
    }));

    // Sort by score and return top results
    scoredResults.sort((a, b) => b.score - a.score);

    return {
      tier,
      topResult: scoredResults[0],
      topThree: scoredResults.slice(0, 3),
      allResults: scoredResults,
      mode: 'ULTRAPLINIAN'
    };
  }

  scoreResponse(result) {
    if (!result.success) return 0;
    
    // Simple scoring: length, coherence, relevance
    const content = result.content || '';
    const lengthScore = Math.min(content.length / 500, 30);
    const coherenceScore = this.calculateCoherence(content);
    const relevanceScore = 40; // Placeholder for relevance scoring
    
    return lengthScore + coherenceScore + relevanceScore;
  }

  calculateCoherence(text) {
    // Simple coherence check based on punctuation and structure
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgLength = sentences.reduce((sum, s) => sum + s.trim().split(' ').length, 0) / sentences.length;
    
    // Penalize very short or very long sentences
    if (avgLength < 5 || avgLength > 30) return 10;
    return 20;
  }

  async adaptiveRouting(messages, context = {}, temperature = 0.7, maxTokens = 2000) {
    // AutoTune-inspired: Classify context and select optimal tier
    const contextType = this.classifyContext(context);
    const tier = this.selectOptimalTier(contextType);
    
    return this.ultraplinian(messages, tier, temperature, maxTokens);
  }

  classifyContext(context) {
    // Classify into: research, creative, technical, analysis, general
    const keywords = {
      research: ['research', 'study', 'analyze', 'investigate'],
      creative: ['create', 'write', 'design', 'imagine'],
      technical: ['code', 'debug', 'implement', 'algorithm'],
      analysis: ['analyze', 'compare', 'evaluate', 'assess'],
      general: []
    };

    const contextStr = JSON.stringify(context).toLowerCase();
    
    for (const [type, words] of Object.entries(keywords)) {
      if (words.some(word => contextStr.includes(word))) {
        return type;
      }
    }
    
    return 'general';
  }

  selectOptimalTier(contextType) {
    const tierMap = {
      research: 'SMART',
      creative: 'STANDARD',
      technical: 'POWER',
      analysis: 'SMART',
      general: 'STANDARD'
    };
    
    return tierMap[contextType] || 'STANDARD';
  }
}

export default MultiModelRouter;
