# ==Snowline==

![](images/field-notes.svg)

![](images/ridge.png)

> **Cross the snowline and hear the mountains echo.**

At dusk, I sat on a sun-warmed boulder by the river and opened my sketchbook to the snowy peak opposite. Behind the pines hid a waterfall, its roar echoing down the valley. The ridge took only a few strokes, yet I rubbed out and redrew the snow's lower edge again and again. From a distance it seemed ==a neat white rim==; on paper, my pencil had to turn at every gully. Sunlit rock faces went deep blue, while snow in the shade hung almost to the pine tops.

## How High Is the Zero-Degree Line?

I held my pencil level before my eyes, wondering how far the zero-degree line lay from that white rim. Suppose the temperature at sea level is **18 °C** and falls by **6 °C** for every kilometre gained. In the margin I wrote the formula, with $h$ for altitude in kilometres and $T(h)$ for temperature in degrees Celsius.

$$
\Large T(h) = 18 - 6h
$$

Down the left edge of the sketch I ticked off a scale upwards from sea level, one division per kilometre. Beside the first tick I wrote 12 °C, beside the second 6 °C, and one division higher the temperature hit zero. Setting $T(h)=0$ gives $h=3$, placing the zero-degree line at ==**3,000 metres**==.

| Altitude h (km) | Temperature T (°C) |
|:---:|:---:|
| 1 | 12 |
| 2 | 6 |
| 3 | 0 |

Above the pines a prominent rock juts out, landing midway between the second and third ticks on my page. If it sits at 2,500 metres, how cold would it be there? I turned the formula into a short function, entered `temp(2.5)`, and marked **3 °C** beside the rock.

```py
def temp(h):
    return 18 - 6*h
```

## Two Lines on the Page

Switching to a violet pencil, I set my ruler at the third tick and drew a light stroke across the mountainside. The violet line crossed my pencilled snow edge three times. Following the snow edge right from the first crossing, the white line plunged into a shaded gully just past the ridge, trailing far below the violet rule.

By the time I put away the ruler, the gullies had gone dark, leaving only a patch of gold on the rock face. How deep the snow drifted in winter, and how many hours of sun each hollow catches in summer, never enter the equation on the page. I turned to a fresh leaf, traced the ridge through the thin paper, and left the snow edge blank. **In late summer, I shall return to this boulder and draw it once more.**
