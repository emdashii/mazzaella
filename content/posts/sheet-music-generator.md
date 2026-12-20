+++
title = "counterpoint generator"
author = ["Elliott Claus"]
date = 2022-06-01
tags = ["music", "code", "design"]
categories = ["projects"]
draft = false
+++

## update 2025-08-11: now available online! {#update-2025-08-11-now-available-online}

view and use this project [here](https://lilypoint.mazzaella.com/)

read about the newer version [here](/posts/lilypoint-update/)

I converted the C++ code to Typescript and put it on a website that runs in the browser. I've been wanting to do this for a long time,
but now with AI the process was much easier.


## counterpoint sheet music generator {#counterpoint-sheet-music-generator}

using c++ and lilypond


### What is counterpoint and why does it make a good candidate for using code to generate music? {#what-is-counterpoint-and-why-does-it-make-a-good-candidate-for-using-code-to-generate-music}

Counterpoint is a specific style of music, where one melody is
generated based on the note that came before, using specific
rules. This means that if you can write a melody, the program can
write a counterpoint to go along with it.

{{< figure src="/lilypond/image1.png" alt="Four two-note examples marked Forbidden, showing parallel fifths, parallel octaves, similar fifths and similar octaves. In each one both voices move in the same direction and land on a fifth or an octave." >}}

These images are from Burstein, L. Poundie., and Joseph Nathan.
Straus.
_Concise Introduction to Tonal Harmony._
W.W. Norton, 2016. The top image demonstrates a counterpoint
melody, and the numbers represent the intervals between the notes.
The bottom image shows some of the rules for what counterpoint
melodies cannot do.


## What were the requirements and challenges for this project? {#what-were-the-requirements-and-challenges-for-this-project}


### Writing Music: {#writing-music}

-   Translating music theory to code
-   Saving music notes
-   Using logic to check for errors
-   Deciding which part of the program does what


### Exporting sheet music: {#exporting-sheet-music}

-   Understanding basic music rules
-   Integrating with LilyPond
-   Exporting different lengths
-   Exporting in different keys
-   Exporting with difrferent time signatures


## Proejct details: {#proejct-details}

This program was written in C++, and was designed to export text
that fit the .ly file format. Here is the class hierarchy diagram.

{{< figure src="/lilypond/image2.png" alt="Class diagram. SpeciesOne and SpeciesTwo inherit from Species. NoteType, Note, GenerateLowerVoice, WritePhrase, Phrase and ExportToFile stand on their own." >}}

The goal for this project is to build a program that generates
correct two-voice counterpoint.

This project has four distinct parts: a note class, a
class/function that combines all the rules, classes of rules, and
a class/function that outputs a .ly file.


### Key Features {#key-features}

-   User chooses length, time signature, and species type
-   Follows all the rules for counterpoint
-   Outputs a LilyPond file with the generated music


### Assumptions {#assumptions}

-   The users are good actors
-   The user will not want to write counterpoint in a minor key
-   The user cannot choose what specific notes they want

Note: Caleb N. and I worked on this project together.

The code still runs, though there are now build errors. I ran it,
and this is what the program looked like:

{{< figure src="/lilypond/image3.png" alt="Sheet music titled does this still work, by Elliott Claus. Two voices move in quarter notes for 30 measures, in D major and then G major, with occasional large leaps down in the lower voice." >}}

 It created a file, which, once I found it, imports into LilyPond
correctly and plays. You can copy the outputted text and put it
into hacklily.org (also linked below) to see the sheet music. I
generated the first two phrases in style 0, then in style 1, then
style 2, then finally style 0 again.

Here is the first bit
of the output:

{{< figure src="/lilypond/image4.png" alt="Two staves of eleven whole notes, a counterpoint melody above a cantus firmus by Haydn. The intervals between them are 8, 6, 3, 6, 3, 6, 8, 6, 6, 6, 8." >}}

I am very impressed that it still runs. It looks like there are
some notes for which the logic may be wrong, given the large jumps
up and down occasionally, and when I listened to it I heard at
least one major second, which I don't think should be there (the
last note in measure five). Still, I haven't looked at this code
in three years, and I'm kinda impressed with my past self. What a
cool project xD

I uploaded all the project files to
[github](https://github.com/emdashii/counterpoint_generator),
as they were being hosted somewhere else, so at least I'll have
a copy of the code.

Here is a bonus image of what the program looked like when it ran:
![Green text in a terminal. For each phrase the program asks for a key, a species type, the number of measures and the notes per measure. Then it asks for a filename, composer and title, and reports that the output file was created.](/lilypond/image5.png)
super impressive xD


### music generated by the program: {#music-generated-by-the-program}

[outputted .txt file](/lilypond/program_output6.1.2022.txt)


### some counterpoint I wrote: {#some-counterpoint-i-wrote}

[sheetmusic pdf](/lilypond/Project1.final.pdf)


### the corresponding .ly file: {#the-corresponding-dot-ly-file}

[.ly file](/lilypond/Project1.final.ly)


## links {#links}

-   [lilypoint.mazzaella.com](https://lilypoint.mazzaella.com/) my lilypond counterpoint generator
-   [hacklily.org](https://www.hacklily.org/) preview .ly files online (and listen to them, in the wrong key)
-   [lilypond.org](http://lilypond.org/) main lilypond site
-   [mutopiaproject.org](https://www.mutopiaproject.org/) free classical sheet music with .ly format available
-   [frescobaldi.org](https://frescobaldi.org/) downloadable lilypond editor
