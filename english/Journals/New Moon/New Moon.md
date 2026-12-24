![](images/field-notes.svg)

# New-Moon Trails on Water

![Fig. 1 Moonlight on the lake and brightness profiles across three shutter speeds (simulated)](images/cover.svg)

> **Abstract** Moonlight falls on the lake and scatters in the wind. Across three exposures with matching shorelights, why do bright reflections merge into golden threads?

Suppose a bright spot moves horizontally at speed $v$. Setting the time origin at the midpoint of the exposure, let $L_0(x)$ be its brightness profile at that instant. Over a shutter duration of $t$ seconds, the time-averaged brightness is

$$
\bar L_t(x)=\frac{1}{t}\int_{-t/2}^{t/2}L_0(x-v\tau)\,\mathrm{d}\tau \tag{1}
$$

## How Far a Gleam Travels

Take the brightest glint on the lake and read along the single row of pixels it crosses. Assume the initial spot has a Gaussian profile with peak 1 and standard deviation 1 pixel. All three curves in Fig. 1 begin from this same spot, moving at a steady **8 pixels per second**.

At an eighth of a second, the spot shifts by only one pixel and the peak stays sharp. Hold the shutter open for two full seconds, and it sweeps across sixteen pixels. A long central stretch stays lit for nearly the same span, flattening the top of the curve into a small plateau.

## Three Equal-Brightness Settings

With the aperture fixed at $f/8$, assume the camera output scales linearly with both shutter time and ISO. Each time the shutter speed quadruples, we cut the ISO to a quarter. Stationary lamps in the frame then serve as a steady reference for comparing brightness.

| Shutter | ISO | Shift | Rel. peak |
| :--- | ---: | ---: | ---: |
| 1/8 s | 1600 | 1 px | 0.960 |
| 1/2 s | 400 | 4 px | 0.598 |
| 2 s | 100 | 16 px | 0.157 |

**Table 1** Sample settings and values from Eq. (1). Relative peak is measured against a stationary spot. A slower shutter lets more light reach the sensor; lowering the ISO only compensates output brightness.

## Area Under the Curve

Summing the average brightness across every position reveals that all three curves enclose the same area. Integrating Eq. (1) along the full horizontal axis, translating the spot leaves the integral unchanged, so

$$
\int_{-\infty}^{\infty}\bar L_t(x)\,\mathrm{d}x=\int_{-\infty}^{\infty}L_0(x)\,\mathrm{d}x \tag{2}
$$

That explains the faint golden thread in a long exposure. ==What is lost from the peak spreads out to either side.== Crop the frame too tightly, and once the spot leaves the view, the enclosed area naturally drops.

On a real lake, one glint snuffs out with a passing crest while another flares a few paces away. Next time I go down to the lake, I mean to train the lens on that small patch beside the pilings and shoot a burst of short exposures first, to see how many separate glints stitch together into that golden thread.
