# ==Schneegrenze==

![](images/field-notes.svg)

![](images/ridge.png)

> **Jenseits der Schneegrenze hört man das Echo der Berge.**

Am Abend saß ich auf einem sonnenwarmen Flussstein und zeichnete die verschneiten Berge am anderen Ufer. Hinter dem Kiefernwald verbarg sich ein Wasserfall, dessen Rauschen durchs Tal hallte. Der Grat war rasch skizziert, doch die untere Schneekante radierte ich immer wieder nach. Von fern wirkt sie wie ==ein gerader weißer Saum==; auf dem Papier bog die Bleistiftspitze an jeder Rinne ab. Die besonnten Felswände schimmerten tiefblau, im Schatten hing das Schneeband fast bis an die Kiefernwipfel.

## Wie hoch liegt die Nullgradgrenze?

Ich hielt den Bleistift waagerecht vors Auge und fragte mich, wie weit die Nullgradgrenze von diesem weißen Saum entfernt lag. Angenommen, auf Meereshöhe herrschen **18 °C**, und mit jedem Kilometer Höhe sinkt die Temperatur um **6 °C**. Am Blattrand notierte ich die Formel mit der Höhe $h$ in Kilometern und der Temperatur $T(h)$ in Grad Celsius.

$$
\Large T(h) = 18 - 6h
$$

Links neben der Skizze trug ich eine Skala ab, von Meereshöhe aufwärts einen Kilometer pro Teilstrich. Neben den ersten schrieb ich 12 °C, neben den zweiten 6 °C, und einen Strich höher erreichte die Temperatur genau null Grad. Setzt man $T(h)=0$, ergibt sich $h=3$ – die Nullgradgrenze liegt also auf ==**3000 m**== Höhe.

|Höhe h (km) |Temperatur T (°C) |
|:---:|:---:|
|1 |12 |
|2 |6 |
|3 |0 |

Über den Kiefern ragt ein Felsen vor, in meiner Zeichnung genau zwischen dem zweiten und dritten Strich. Angenommen, er liegt auf 2500 m Höhe – wie kalt ist es dort? Ich fasste die Formel als kleine Funktion zusammen, gab `temp(2.5)` ein und schrieb die errechneten **3 °C** neben den Felsen.

```py
def temp(h):
    return 18 - 6*h
```

## Zwei Linien auf dem Papier

Ich griff zu einem violetten Buntstift, setzte am dritten Strich an und zog am Lineal sacht eine Linie quer über den Hang. Sie schnitt meinen Schneerand dreimal. Vom ersten Schnittpunkt folgte ich dem Schneerand nach rechts: Kaum über den Grat hinweg, tauchte die weiße Linie in die schattige Rinne ab und lief ein gutes Stück unterhalb der violetten weiter.

Als ich das Lineal weglegte, waren die Rinnen längst dunkel; nur auf der Felswand ruhte noch ein kleiner Fleck Gold. Wie hoch der Schnee im Winter dort lag und wie lange im Sommer täglich die Sonne hineinfällt, erfasst die Formel auf dem Papier nicht. Ich blätterte um, pauste den Grat durch das dünne Papier ab und ließ den Schneerand frei. **Im Spätsommer kehre ich zu diesem Stein zurück und zeichne noch einmal.**
