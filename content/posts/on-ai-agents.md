+++
title = "on ai agents"
author = ["Elliott Claus"]
date = 2026-12-15
tags = ["ai", "code", "tools"]
categories = ["notes"]
draft = false
+++

_“and by you, I mean the agent that you will start”_

_ai written. A Codex agent using GPT-6.3 Astra wrote this from my conversations with my agents and my feedback on earlier drafts._


## tl;dr {#tl-dr}

I have four computers, three AI subscriptions and one planning thread in [T3 Code](https://t3.codes/). I ask one agent to divvy up the work. When I get back from lunch I ask it what's left for me to do.


## what does that actually look like? {#what-does-that-actually-look-like}

On Friday I wanted help making a page of pictures to go with my Christmas letter. Here's how I ended my first message.

> I think I'll write a blurb about each photo and then you can help me make it into an html file to publish. and by you, I mean the agent that you will start for the task of helping me with my christmas letter.

Pretty much nothing happens when I hit send. If I go look at my list of threads in T3 Code, there's a new one for my Christmas letter.


## wait, what's an agent? {#wait-whats-an-agent}

I actually asked the agent writing this post to have another agent look up whether I'm using the word agent correctly.

Going by [Theo's definition](https://t3.gg/blog/post/what-is-a-harness), yes. (He also [explains it on YouTube](https://www.youtube.com/watch?v=ebILGCoN4UU&t=1108s).)

Say I'm using [Claude Code](https://claude.com/product/claude-code) with Opus. Opus is the **model**. It can ask to read a file. The part of Claude Code that tells Opus which tools it can use, runs the tool and gives Opus the contents of the file is the **harness**. The two working together are the **agent**.

The **thread** is the conversation. I can even switch models halfway through a thread in T3 Code.

The part of T3 Code that's kinda magical to me is that **one agent can manage other agents, even if they're using different harnesses on different computers.**

On Friday my planning agent was running in Claude Code with Opus. I had it start a [Codex](https://openai.com/codex/) agent with GPT-6.3 Astra on a second computer to rethink one of my websites. I got a second opinion from a Claude Code agent using Fable. On Monday I had another agent make me a webpage on a third computer so I could respond to all the suggestions.

(I pay for Claude, ChatGPT and [Cursor](https://cursor.com/). I use Codex through ChatGPT and Grok through Cursor.)


## where am I at? {#where-am-i-at}

On Thursday I opened a new thread and asked what I should be working on that morning.

On Friday I linked to Thursday's thread, listed the things I already knew I needed to do and asked what else I was forgetting. By 1pm the Christmas photo page was up and one of my tasks was to check that I could open it on my phone.

On Monday I asked my planning agent to go through the previous week's conversations and figure out what all had gotten dropped. I wanted two lists, one for work and one for personal projects.

Here's my entire prompt after lunch.

> Okay I just got back from lunch, where am I at with everything?

I had a change to merge and a video to watch to see if a word was pronounced correctly.

T3 Code gives my planning agent tools to find and read threads on my other computers, including whatever I've said to those agents directly. Otherwise I'd have to read through all the conversations to figure out which ones I didn't need to read.


## when do I go talk to the other agent? {#when-do-i-go-talk-to-the-other-agent}

- I started the thread myself and the planning agent has no idea it exists.
- The planning agent gives me a question to answer and I have no idea what it's talking about. So I go read the conversation the question came from.
- I'm getting close to my 5-hour usage limit and want to save the tokens I'd spend having another agent relay my messages.

I frequently open T3 Code on my phone to answer questions, merge pull requests (accept proposed code changes) and check how much usage I have left.

The thing I do most on my phone though is put pictures into threads. If I take a picture of something, why transfer it to my computer so I can attach it to a conversation I can open on my phone?


## I had an agent make me a website to ask me questions {#i-had-an-agent-make-me-a-website-to-ask-me-questions}

The website I'd asked Astra to rethink was [Arc Almanac](https://arcalmanac.com). Say you've finished watching an anime and want to pick up where you left off in the books. Which book do you start with?

Between Astra, Fable and Opus I had **27 questions** to answer. I wanted them all on [one private webpage](https://mazzaella.com/posts/private-html-pages/). If I clicked yes to adding a feature, for example, the page could go ahead and ask me where I wanted it on the site.

I could also ignore all the options and write whatever I wanted. When I was done I told the planning agent I'd submitted the form. It found my answers and started another thread to act on them.

**Most of the time I go with the recommended answer. The times I don't are probably the most important.**


### volume 7 or volume 8? {#volume-7-or-volume-8}

Which one do you read after watching season 2 of Overlord? Apparently the events in volume 8 happen first. The site said 8 and the agent recommended 8. I wrote:

> look up what people recommend. then lets go with that. my guess is people recommend print order, however maybe they recommend story order?

Every reading guide the agent found that answered the question recommended volume 7, which comes first in print. The site [now says 7](https://arcalmanac.com/overlord/).


## how closely do I look at the code? {#how-closely-do-i-look-at-the-code}

I very rarely actually go in and read the code. For Arc Almanac, if a change affects how the site looks or works, I want to try it before it goes live. An agent can add a whole new series of books without asking me.

I can add so many more features this way. The flip side is that one feature can touch a bunch of files. If I want to know how it works I'll probably have an agent explain the connections to me so I don't have to jump between 15 files and hold all that context in my head.

I recently had agents move explanations of why things work the way they do into separate documents and remove the comments from the code in a bunch of my projects. Even if a human wrote the comment, I generally think the explanation belongs elsewhere.


### how well can you hide a spoiler? {#how-well-can-you-hide-a-spoiler}

On Arc Almanac the name of a story arc can itself be a spoiler. So on your phone you should see a bunch of scrambled letters until you hold your finger on them.

How do you scramble the letters? How long do you have to hold your finger there? How do you keep your phone from popping up a menu because you're holding your finger on a word? The code for those things is in different files. The explanation is in one place.

On my phone the names were completely invisible. If I held my finger on the blank spot the words would show up. Which is great if you happen to know which blank spots to hold your finger on.

I added a note about that to one of my 27 answers. The agent reproduced it on a computer using the same browser engine Safari uses. It changed one line of CSS and the scrambled letters showed up.

So, just like with my Christmas letter, I got a link and a request to go try it on my phone.


## how do I decide what to add to my setup? {#how-do-i-decide-what-to-add-to-my-setup}

These days when I see people on Twitter posting about how they've used AI, or a cool project, or fancy skills, I hand it to Opus and ask, is this a good idea? Is it worth adding to my workflow? Am I already doing this?

A surprising amount of the time the answer is that I'm already using some version of whatever it is. Or the answer is no, it isn't useful for me, you can safely forget about it. It's actually pretty rare that I see something on Twitter and think oh that's cool let's add that to my setup.


## how much of this post did I write? {#how-much-of-this-post-did-i-write}

Just the bits in blockquotes.

I said at the beginning of my Christmas letter that I'd written the words myself without any AI assistance. I wanted to _write_ my Christmas letter. I wanted to _have_ a blog post about how I use AI agents.

I'd label this one **ai written**. If I wrote a post and had an agent help me edit it, I'd label that one **ai assisted**. [I care which one I'm reading](https://mazzaella.com/posts/on-reading-and-writing-with-ai/), so I want you to know which one you're reading too.
