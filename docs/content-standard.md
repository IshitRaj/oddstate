# Oddstate content standard

## Purpose

Oddstate helps developers discover, understand, reproduce and test unexpected software behaviour. Every case should teach something useful and help someone make a better engineering decision.

Accuracy, clarity and practical relevance matter more than the number of published cases.

## Case selection

Choose behaviours that developers can realistically encounter in applications, libraries or infrastructure. Prefer cases that expose incorrect assumptions, subtle failures, boundary conditions or differences between expected and actual behaviour.

A case should have one clear central lesson, a reproducible observation and a meaningful application. Avoid near duplicates, arbitrary trivia and examples that exist only to increase coverage or search traffic.

## Writing

Write in simple, natural English using consistent British spelling. Preserve technical terminology and exact API names. Assume the reader understands basic programming but may be unfamiliar with the specific behaviour.

Start with the smallest useful input and its surprising result. Explain why it happens, where it matters and what the developer needs to consider. Distinguish the observed behaviour from the behaviour an application should choose.

Use concrete examples rather than abstract descriptions. Introduce technical terms where they help understanding. Keep explanations focused and let the complexity of each case determine its length.

Avoid generic introductions, repetitive conclusions, exaggerated claims, unnecessary headings and sentences that merely restate the example. Do not use em dashes or decorative punctuation in prose. Preserve punctuation where technically necessary.

## Research and accuracy

Prefer original specifications, official documentation, standards and authoritative technical references. Use sources that directly support the claims being made.

Distinguish requirements defined by a specification from implementation details, runtime observations and engineering recommendations. Explain relevant version, platform, locale and environment limitations.

Never invent references, results or evidence. Investigate conflicting information before publishing. State uncertainty when a claim cannot be established.

## Examples and fixtures

Examples should be small enough to understand and realistic enough to reuse. Include the inputs, relevant conditions and observed results needed to reproduce the behaviour.

Fixtures must serve a clear testing purpose. Preserve their original bytes when formatting, encoding or line endings matter. Explain unusual fixture properties only when they affect interpretation or reuse.

Try the exported fixture as a consumer would use it. Record any required transformation or environment setting in its fixture description.

Recommendations should account for application requirements rather than imply that every unusual behaviour is a bug or that one solution fits every application.

## Verification

Verify the central technical claim through executable reproduction in the supported environment. A passing structural validation check is not evidence of runtime behaviour.

Check that the reproducer fails if you remove essential setup or erase the distinction between the inputs it compares.

Record actual execution evidence and preserve the distinction between historical evidence and new verification runs. Do not imply compatibility with environments that have not been tested. Follow the established corpus contribution and verification workflow.

## Discoverability

Write descriptive titles and summaries using the API names, symptoms and terminology developers naturally search for. Include useful alternative terms when they accurately describe the same problem.

Make each case independently understandable and useful to readers and coding agents. Connect genuinely related cases where doing so helps discovery or understanding.

Do not repeat keywords artificially, create thin pages or claim search demand without evidence. Useful content is the priority.

## Editorial review

Before accepting a case, confirm that its main lesson is clear, its claims are supported, its examples and fixtures are useful, and its verification scope is honest. Remove unnecessary wording without removing important technical context.

Keep this document focused on editorial principles. Repository documentation and the existing corpus define the contribution process and technical implementation.
