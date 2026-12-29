# Motion

## Four moves

Real things speed up and slow down. Pick the move by what the thing is doing.

| Move | Like | For | Code |
| --- | --- | --- | --- |
| Land | A ball rolling to a stop | Things that arrive | `land` |
| Leave | A car pulling away | Things that go | `leave` |
| Glide | An elevator between floors | The whole view, and one shape turning into another | `glide` |
| Pop | A spring | Likes, badges, wins | `pop` |

Pop is for good news only. When everything bounces, nothing is special.

## How long things take

| What | How long | Why |
| --- | --- | --- |
| The view zooms to a button | 0.9 seconds, then holds | So people see the press |
| The cursor arrives | A bit before the press, about 0.2 seconds | So the press never feels rushed |
| Words hold after landing | 1 second | So people can read them |
| The name at the end | Well over 1 second | So people remember it |

The cursor's path bends a little, like a real hand's. `cursor()` does that, and dips on each press. Park it off screen when it has nothing to do.

## Joins

People follow a shape with their eyes, so never take it away from them. Find a shape that is in both scenes and turn one into the other.

| Join | What happens | Use it for |
| --- | --- | --- |
| Shrink and open | It shrinks to a dot, then opens as the next thing | Buttons and names |
| Grow to fill | One color grows until it is the background | A new background |
| Stretch | A circle pulls out into a long bar | Switches, text boxes, messages |
| Split | One drop breaks into many | Lists and groups |

In code there is one shape for the whole film. `STEPS` lists what it becomes, and each step names only what changes:

```ts
[7, 1, glide, { w: 200, h: 200, r: 100 }],               // shrink
[8, 1, land, { w: 1240, h: 200, r: 100, color: C.card }], // stretch into a message
```

Fade the contents out just before the shape changes and in just after. A shape with its old words still inside looks like a mistake.

Try two versions of a join when it matters. The second is often the one you keep.

## When it looks wrong

| You see | Do |
| --- | --- |
| It feels stiff | Slow the end down more: Land, not a straight line |
| The cursor looks like a robot | Bend its path, and get it there earlier |
| You can't read the words | Hold them still for a second after they land |
| Two things fight for attention | Let one land before the other starts |
| A jump between frames | A step starts from a value the shape doesn't have yet. Check the step before it |
