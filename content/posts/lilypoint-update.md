+++
title = "updates to lilypoint, an online counterpoint generator"
author = ["Elliott Claus"]
date = 2026-12-14
tags = ["music", "code", "tools", "ai"]
categories = ["projects"]
draft = false
+++

_ai written. GPT-6.3 Astra wrote this from my dictation, my 2022 post and lilypoint's history, and I told it what to change._


## tl;dr {#tl-dr}

[lilypoint](https://lilypoint.mazzaella.com/) writes sheet music for you to sight sing or play. You can now have it play one part while you sing the other. [Try these two measures](https://lilypoint.mazzaella.com/?p=D.minor.1.2.4-4.1125923863.80&title=two+measures&composer=lilypoint&selected=0).

[Counterpoint](https://en.wikipedia.org/wiki/Counterpoint) is when you have two or more independent melodies going on at the same time, like at the end of those two measures where one part goes up from C sharp to D and the other goes down from E to D.


## what I use it for {#what-i-use-it-for}

I use it for sight singing. I'd like to be able to pull up a page of music and have my wife sing one line and me sing the other. However, I'm not good enough to do that.

I've played a few of the phrases on the piano to warm my fingers up, but I haven't done much of that.


## try singing the top line {#try-singing-the-top-line}

{{< figure src="/images/lilypoint/write-desktop.png" alt="Write playing the C sharp and E just before the last two D's" >}}

1.  Open [the example](https://lilypoint.mazzaella.com/?p=D.minor.1.2.4-4.1125923863.80&title=two+measures&composer=lilypoint&selected=0) and hit **Play phrase** to hear both parts.
2.  Change **Both voices** to **Cantus firmus**. Here, that's the bottom line.
3.  Check **Count in** and hit **Play phrase** again. You both start on the same D. (Yes, those are both treble clefs.)

To repeat just the second measure, click **Practice sheet**. Set both **First measure** and **Last measure** to 2, select **Cantus firmus** again, check **Loop** and hit play.

{{< figure src="/images/lilypoint/practice-desktop.png" alt="Practice set to repeat the second measure" >}}

The computer plays E D E D. Try singing C D C D along with it. (If you can't find the C, try looping that measure with **Both voices** first.)

Now sing what's written, C D C♯ D. That C♯ is called the leading tone. Listen for how it pulls you up to the last D.

The computer does exactly the same thing twice and you almost do.


## why a text file? {#why-a-text-file}

The [old version of lilypoint](https://lilypoint.mazzaella.com/classic.html) gave you a text file. In 2019 when Caleb N. and I wrote [the original C++ program](https://github.com/emdashii/counterpoint_generator) for a class, we had to figure out how to get from a bunch of notes to a piece of sheet music.

It turns out there's a program called [LilyPond](https://lilypond.org/) that will do that for you if you give it a text file. Here's the entire bottom part of the example above in LilyPond.

```text
d'4 f'4 a'4 g'4 e'4 d'4 e'4 d'4
```

To hear the first piece our program wrote, we copied the text into an online editor. We also downloaded LilyPond so we could make the sheet music on our computers.

This was one of the first times I really embraced plain text as a way of storing information. I've continued that with [org files](https://orgmode.org/) and Markdown files. It's made the transition to using AI much easier, since it can read all of those.

In August of 2025 I thought AI was good enough to do the port from C++ to TypeScript for me. I wanted it to be a challenge for the AI, and it was. I'm pretty sure Opus 5.5 could do it now with no sweat.

After that you could generate the text in your browser, then click another button to see the sheet music in [Hacklily](https://www.hacklily.org/), an online LilyPond editor.


## eight versions of the website {#eight-versions-of-the-website}

Here's how I started my prompt to Fable 5.1 in September of 2026.

> I don't like the UI for this app. It feels like there are too many button presses, and using the embedded iframe to display the notes is really hacky.

I asked for at least five versions I could try out. I got six. I didn't spend much time on any of them. In [one version](https://lilypoint.mazzaella.com/proto/04-sentence.html) you could change the words in a sentence to change the music. It was a cool idea, though a little impractical. If you asked it for four notes against one, it crammed so many notes onto each line that they overlapped.

I started out asking GPT-6 Astra to make a seventh version. By the end of that same prompt I was asking for an eighth. Those two became Write and Practice.

-   **[Write](https://lilypoint.mazzaella.com/)** opens right up to a piece of sheet music. If you like everything except the second phrase, you can change just that one. You pick the key and how many measures you want, and lilypoint picks the notes.
-   **[Practice](https://lilypoint.mazzaella.com/practice.html)** lets you pick a lesson and then just keep scrolling through sheet music. You can keep the phrases you like and open them all together in Write. (I did end up keeping the sentence you can edit.)

[You can still try all eight.](https://lilypoint.mazzaella.com/proto/)


## does it write correct counterpoint? {#does-it-write-correct-counterpoint}

In [my 2022 post about the C++ program](https://mazzaella.com/posts/sheet-music-generator/) I mentioned hearing a major second at the end of measure five of [the piece it wrote](https://mazzaella.com/lilypond/image3.png). Sure enough, [the text file](https://mazzaella.com/lilypond/program_output6.1.2022.txt) has an A in the top part and a B in the bottom part. The bottom part is higher than the top part.

The [new generator](https://github.com/emdashii/lilypoint) checks the finished music against [a set of rules for student exercises](https://github.com/emdashii/lilypoint/blob/main/plans/counterpoint-profiles.md), one of which is that the parts can't cross. Sometimes it gives up without finding a solution. Also, passing all the checks doesn't mean that the music will be particularly interesting or easy to play.

For example, [this passed in October](https://github.com/emdashii/lilypoint/blob/main/plans/exercise-audit.md).

A♭ B♭ A♭ B♭ A♭ B♭ A♭ B♭ A♭ B♭ A♭ B♭ C A♭ B♭ A♭

One of the rules was that you could only hit the highest note once. Well, if you start on A♭ and pick C for your highest note, that doesn't leave you a whole lot of options for the other 15 notes. Now a bottom part that long has to use at least four different pitches.


## one more thing about sight singing {#one-more-thing-about-sight-singing}

If you followed my instructions at the beginning of this post, I pretty much ruined those two measures for you as a sight singing exercise. I had you listen to both parts, told you what the notes were, and then had you sing the same measure over and over again.

So go back to [those two measures](https://lilypoint.mazzaella.com/?p=D.minor.1.2.4-4.1125923863.80&title=two+measures&composer=lilypoint&selected=0) and hit **R** to get two new ones. This time see if you can sing the top line before you hit play.
