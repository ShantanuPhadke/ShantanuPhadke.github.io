---
title: "Behavioral cloning on Push-T with MSE and flow matching"
date: 2026-12-26
description: "For CS 285, I trained two policies to push a T-shaped block. Both used squared error. What changed was what I asked the network to predict."
topic: "Imitation learning"
draft: false
---

Imagine you need to get behind a T-shaped block. You can go around its left side or its right. If you average those two routes point by point, you might end up pushing straight into the block before you're in position.

That’s the problem I wanted to understand in the first assignment of Berkeley’s CS 285. I implemented two ways to learn from expert demonstrations in Push-T. One policy predicts a sequence of targets directly. The other uses flow matching to generate a sequence from noise. You can find [my implementation of both policies on GitHub](https://github.com/ShantanuPhadke/homework_spring2026/tree/main/hw1/src/hw1_imitation).

## Where behavioral cloning fits

**Imitation learning** is the broader goal of teaching an agent to act by learning from demonstrations. One way to do that is to infer what the expert is trying to achieve, learn a reward function that captures that goal, and then train a policy to maximize it. That approach is called inverse reinforcement learning.

**Behavioral cloning** takes a more direct route. It treats demonstrations as supervised training data. Given what the expert could see, what would the expert do next?

In Push-T, I trained both policies on the same kind of example, pairing the state of the scene with the expert’s next eight moves. I used the environment’s reward to evaluate the policies. During training, the demonstrations supplied the answers.

## Eight moves at a time

The goal in Push-T is to push the block into a target pose. The policy sees five numbers describing the agent’s position and the block’s position and orientation. Each action is a pair of coordinates telling the agent where to move.

I trained both policies to produce **eight actions at once**. The agent follows those eight targets before it looks at the state again. That makes the route around the block a useful example. Once the policy picks a route, it has to live with that choice for eight steps.

## What does the network predict?

My baseline is **deterministic behavioral cloning**. For a given state, it always predicts the same sequence. The network takes the five state values and outputs 16 numbers. I reshape those into eight coordinate pairs and compute the mean squared error (MSE) against the expert’s sequence.

For a given state, the prediction that minimizes expected squared error is the average expert sequence. If the demonstrations agree on a route, that’s a useful answer. If they split evenly between left and right, the average can be a route nobody took.

With flow matching, I implemented **generative behavioral cloning**. The goal is to learn a distribution of expert sequences for each state, so the policy can sample one plausible route at a time. It’s still cloning the expert’s behavior. What changes is how the network learns from each demonstration.

The surprising part was that I could keep the same MSE loss function. I changed the training target to a **velocity**.

For each expert sequence `A`, I sample Gaussian noise `Z` of the same shape. I pick a time `t` between zero and one and construct a point along the straight line between them.

```python
x_t = (1 - t) * Z + t * A
target_velocity = A - Z
```

The network sees the state, the partially formed sequence `x_t`, and `t`. I measure the squared error between its predicted velocity and `A - Z`. Here, velocity describes how to change all 16 numbers in the sequence. The agent hasn’t moved yet.

At inference, I start with fresh noise and take ten Euler steps. Each step adds a tenth of the predicted velocity to the current sequence. Different starting points can lead to different routes from the same observed state. The cost is ten network evaluations per chunk, compared with one for the baseline.

## How the runs compared

I picked the flow matching run with the highest recorded mean peak reward and compared it with my latest completed MSE run. Both used three hidden layers of 256 units and seed 42. Since the training losses measure different quantities, I compared performance in Push-T. The evaluation takes the highest reward reached in each episode and averages those peaks across 100 episodes.

![Training curves for both policies. Flow matching loss falls from a noisy start, and its mean peak reward reaches 0.852 at 90,000 steps. Direct MSE reward peaks at 0.676 at 60,000 steps.](/assets/push-t/training.svg)

I plotted the loss on a single training batch every 1,000 steps and the evaluation reward every 10,000 steps. The two loss plots use different scales because one measures velocity error and the other measures action error.

The direct policy had an early lead. Flow matching first pulled ahead at the 30,000-step evaluation and stayed ahead at every remaining checkpoint. Flow matching peaked at 0.852 at 90,000 steps. At 100,000 steps, the gap was about **0.20 in mean peak reward**.

## What the rollouts looked like

I watched both policies from the same starting positions at 100,000 steps. The most interesting difference was what happened after the block first lined up with the target.

**Episode 0** · [Flow matching](/assets/push-t/flow-0.mp4) · [Direct MSE](/assets/push-t/mse-0.mp4)

Both policies got the T close to the green outline about four seconds in. The flow matching policy kept the crossbar close to the target for several seconds while the agent moved around it. The MSE policy pushed the stem sideways, rotated the block back into place, then tipped it away again near the end. Both could earn a high peak reward even though neither held the T perfectly still.

**Episode 2** · [Flow matching](/assets/push-t/flow-2.mp4) · [Direct MSE](/assets/push-t/mse-2.mp4)

Here I preferred the direct policy’s approach. It nudged the end of the stem into place and the episode ended at six seconds. Flow matching also got close by then, but the agent kept circling the block. A late push shifted the T up and to the right, exposing the green target underneath.

The higher average score for flow matching tells me it got closer to the target across these evaluations. It doesn’t tell me how long the block stayed there. I’d like to compare peak reward with final reward to see how often a good push was undone by the next one.
