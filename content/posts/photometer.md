+++
title = "diy photometer"
author = ["Elliott Claus"]
date = 2022-05-29
tags = ["design", "diy"]
categories = ["projects"]
draft = false
+++

## Designing and manufacturing a DIY Photometer {#designing-and-manufacturing-a-diy-photometer}

{{< figure src="/photometer/finishedphotometer.jpg" alt="Finished photometer, a blue plastic box with a blank LCD screen on a white cover plate. Below the screen are two small push buttons and a round black cap." >}}

{{< figure src="/photometer/PCB-V1.4.jpg" alt="Circuit board layout labeled Photometer v1.4, Elliott Claus. An Arduino Nano sits in the middle, with the screen connector above it, two buttons on the left, and LEDs, resistors, adjustable resistors and a TSL257 light sensor along the bottom." >}}


## Photometer and custom PCB {#photometer-and-custom-pcb}


### What is a photometer? {#what-is-a-photometer}

A photometer is a device that measures the transmission of light
  through a liquid, from which you can calculate properties of the
  liquid. The photometer that I designed measures the pH of
  seawater.


### Abstract {#abstract}

Many professional biologists are doing ocean acidification
research, but this requires expensive machinery to monitor pH
levels accurately. This project's goal is to make an accessible
and accurate DIY photometer to measure ocean pH, with the goal
of it being used in high school classrooms. This photometer is
upgraded from a design by Yang et al. in their paper, “Seawater
PH Measurements in the Field: A DIY Photometer with 0.01 Unit PH
Accuracy.” The main improvements involve simplifying the
building process using a custom printed circuit board (PCB),
having clear building instructions and usage procedures, adding
a third LED to make the measurements more accurate, and updating
code to calculate the pH on the device. After testing, this DIY
photometer design successfully meets the +/- 0.01 pH precision,
while being simple and cost effective to build. The total cost
is around $80.


## Skills demonstrated: {#skills-demonstrated}

-   Research/reading scientific literature
-   Project management
-   Prototyping and design
-   SolidWorks
-   KiCAD/PCB design
-   Coding for Arduino
-   Experiment design and execution
-   Data analysis


## Related links: {#related-links}

-   [Build Instructions](/photometer/Building-Instructions.pdf)
-   [Sample Procedure](/photometer/DIY-Photometer-Sample-Procedure.pdf)
-   [Google drive folder](https://drive.google.com/drive/folders/12e3psiflYahUNBUbpTbVONxisq1LnBot) with all project files
