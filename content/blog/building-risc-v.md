---
title: Building a RISC-V Processor From Scratch
date: 2024-11-15
excerpt: A deep dive into designing a pipelined RISC-V processor in Verilog — from ISA specification to working simulation.
tags: [Computer Architecture, Verilog, RISC-V, Hardware Design]
---

# Building a RISC-V Processor From Scratch

Designing a CPU from the ground up is one of the most rewarding exercises in computer engineering. This post walks through my journey of implementing a pipelined RISC-V processor in Verilog.

## Why RISC-V?

RISC-V is an open-source instruction set architecture (ISA) that's taken the hardware world by storm. Unlike ARM or x86, it's completely free to use, modify, and implement. For a student, it's the perfect playground — the ISA spec is clean, well-documented, and small enough to implement in a semester.

## The Architecture

I started with a **single-cycle** implementation to get the fundamentals right, then evolved it into a **5-stage pipelined** design:

1. **Instruction Fetch (IF)** — Read from instruction memory using the PC
2. **Instruction Decode (ID)** — Parse opcode, read registers, generate control signals
3. **Execute (EX)** — ALU operations, branch target calculation
4. **Memory Access (MEM)** — Load/store to data memory
5. **Write Back (WB)** — Write results back to register file

## Handling Hazards

The real challenge in pipelining isn't the pipeline itself — it's the hazards:

- **Data hazards**: Solved with forwarding (bypassing) from EX/MEM and MEM/WB stages
- **Control hazards**: Added a simple branch predictor (predict-not-taken) with pipeline flushing
- **Structural hazards**: Separate instruction and data memories eliminated most conflicts

## Key Learnings

Building this processor taught me more about computer architecture than any textbook. Some takeaways:

- **Hardware thinks in parallel.** Every wire is active every cycle. You don't "call a function" — you route signals.
- **Timing is everything.** The critical path determines your clock speed. One slow adder can bottleneck the entire chip.
- **Verification matters more than design.** I spent 60% of my time writing testbenches and debugging waveforms in ModelSim.

## What's Next

I'm currently working on adding a simple cache hierarchy and exploring how this design could be synthesized onto an FPGA. Stay tuned.
