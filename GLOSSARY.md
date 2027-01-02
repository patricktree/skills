# Skills

Agent skills, grouped in collections. Tooling is the only collection so far: it shares one set of recommendations across repositories and lets each repository decide what it follows.

## Language

**Collection**:
A group of skills that serve one purpose, in a folder of its own under `skills/`.
_Avoid_: Category, skill pack

### Tooling

**Tooling skill**:
A standalone, versioned set of **Guidelines** for one topic, such as a tool or a file.
_Avoid_: Preset, rule set

**Guideline**:
The smallest piece of advice a **Consuming repository** could sensibly adopt or skip on its own, together with its reasons.
_Avoid_: Rule, setting

**Guideline ID**:
The short, descriptive name that identifies a **Guideline** within its **Tooling skill**, separate from its title.
_Avoid_: Guideline number, title

**Consuming repository**:
A repository that applies a **Tooling skill**.
_Avoid_: Consumer, target project

**Recorded decision**:
A **Consuming repository**'s reasoned choice to skip or adapt a **Guideline**, or its answer to a question that the repository's contents cannot settle.
_Avoid_: Exception, override

**State file**:
The **Consuming repository**'s own record of its **Recorded decisions** for one **Tooling skill**, for the whole repository or for one package.
_Avoid_: Lock file, config

**Major change**:
A change to a **Tooling skill** that could give a **Consuming repository** that fully followed the previous version a different result, or raise a new question for it.
_Avoid_: Breaking change

**Improvement**:
A difference between a **Consuming repository** and a **Tooling skill** whose reason would also hold in other repositories that could use the skill.
_Avoid_: Feedback, upstream change
