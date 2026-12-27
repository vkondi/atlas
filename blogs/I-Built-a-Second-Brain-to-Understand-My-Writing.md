---
title: 'I Built a Second Brain to Understand My Writing. It Started Questioning My Engineering Decisions.'
tags:
  - ai-agents
  - rag
  - local-ai
  - artificial-intelligence
  - knowledge-management
created: 2026-12-27
status: published
publications:
  - platform: devto
    url: https://dev.to/vishdevwork/i-built-a-second-brain-to-understand-my-writing-it-started-questioning-my-engineering-decisions-pg0
    published_at: 2026-12-27
---

[⬅️ Back to Blogs](README.md)

![I-Built-a-Second-Brain-to-Understand-My-Writing-It-Started-Questioning-My-Engineering-Decisions](../assets/blogs/I-Built-a-Second-Brain-to-Understand-My-Writing-It-Started-Questioning-My-Engineering-Decisions.png)

A few months ago, I decided to solve a problem that I suspect many developers have.

I'd accumulated years of technical blog posts, Markdown notes, code snippets and random thoughts about software engineering. Finding something I'd written earlier was becoming increasingly difficult.

I could remember writing about a particular topic. I just couldn't remember where, when or, occasionally, what I'd actually said.

So I decided to build a personal AI assistant that could read all my writing and answer questions about it.

A second brain, essentially.

Because apparently, the first one had too many open tabs.

I put together a local setup using Python, Ollama, ChromaDB, nomic-embed-text and an LLM. The idea was straightforward: ingest my Markdown files, generate embeddings, store them in a vector database and retrieve relevant chunks whenever I asked a question.

A nice little RAG application. Nothing too ambitious.

Once everything was running, I decided to test it with a question:

"What are my views on frontend architecture?"

The response was surprisingly good. It retrieved relevant passages from my articles, summarised my opinions and even cited the source documents.

I was pleased.

So I tried a slightly more interesting question:

"How have my views on frontend architecture evolved over time?"

That's when things got entertaining.

Apparently, I had some rather strong opinions.

In one article, I was advocating for keeping frontend architecture simple. In another, I was discussing the benefits of micro frontends. Somewhere else, I was explaining why certain abstractions were unnecessary.

And in yet another piece, I was enthusiastically discussing a new tool that was supposedly going to change how we build frontend applications.

My AI assistant wasn't confused. It was doing exactly what I'd asked: retrieving relevant information and presenting it together.

Unfortunately, my writing history looked like a technical version of someone arguing with themselves.

The problem wasn't the AI. It was the source material.

I'd effectively built a system that could dig through years of my technical opinions, put contradictory statements next to each other and politely ask me to explain myself.

A personal knowledge assistant had accidentally become a personal accountability assistant.

And the worst part? I couldn't even blame the AI.

I had written all of it.

There's a broader lesson here, too.

AI can make information more accessible, but it doesn't automatically make that information consistent, current or correct. Sometimes it just makes your existing mess considerably easier to navigate.

I've since become a little more careful about what I ask my second brain.

Not because I don't trust the technology.

I'm just not entirely sure I trust the person who wrote all those blog posts.

---

![AI Agents](https://img.shields.io/badge/AI_Agents-🧠-purple?style=flat-square) ![RAG](https://img.shields.io/badge/RAG-🔍-orange?style=flat-square) ![Local AI](https://img.shields.io/badge/Local_AI-💻-teal?style=flat-square) ![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.blogs/I-Built-a-Second-Brain-to-Understand-My-Writing.md)
