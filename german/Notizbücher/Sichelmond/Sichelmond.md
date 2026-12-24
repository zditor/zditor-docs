![](images/field-notes.svg)

# Lichtspuren auf dem Wasser bei Sichelmond

![Abb. 1 Mondreflexe auf dem See und Helligkeitsprofile bei drei Belichtungszeiten (Simulation)](images/cover.svg)

> **Kurzfassung** Mondlicht fällt auf den See und zerstreut sich im Wind. Warum fließen die Lichtpunkte im Wasser bei drei Belichtungen mit ähnlich hellen Uferlichtern zu einer goldenen Linie zusammen?

Angenommen, ein Lichtfleck bewegt sich waagerecht mit der Geschwindigkeit $v$. Setzen wir die Mitte der Belichtung als Zeitnullpunkt und bezeichnen die Helligkeitsverteilung in diesem Moment mit $L_0(x)$. Bleibt der Verschluss $t$ Sekunden geöffnet, lautet die mittlere Helligkeit

$$
\bar L_t(x)=\frac{1}{t}\int_{-t/2}^{t/2}L_0(x-v\tau)\,\mathrm{d}\tau \tag{1}
$$

## Wie weit ein Lichtpunkt wandert

Ich greife den hellsten Punkt auf dem See heraus und lese die Pixelzeile entlang seiner Bahn aus. Angenommen, der ursprüngliche Lichtfleck folgt einer Gauß-Verteilung mit dem Spitzenwert 1 und einer Standardabweichung von 1 Pixel. Alle drei Kurven in Abb. 1 starten von diesem Fleck; das Tempo liegt fest bei **8 Pixel pro Sekunde**.

Öffnet der Verschluss eine Achtelsekunde lang, rückt der Fleck nur um ein Pixel weiter, und die Spitze bleibt scharf. Bleibt er volle zwei Sekunden offen, überstreicht der Fleck sechzehn Pixel. Ein langer mittlerer Abschnitt wird fast gleich lang beleuchtet, sodass die Kurve oben ein kleines Plateau bildet.

## Drei gleich helle Einstellungen

Die Blende bleibt fest bei $f/8$, und die Bildhelligkeit der Kamera sei proportional zu Belichtungszeit und ISO-Wert. Vervierfache ich die Belichtungszeit, reduziere ich den ISO-Wert auf ein Viertel. So dienen die ruhenden Lampen im Bild als Maßstab für den Helligkeitsvergleich.

| Verschlusszeit | ISO | Weg | Rel. Maximum |
| :--- | ---: | ---: | ---: |
| 1/8 s | 1600 | 1 px | 0,960 |
| 1/2 s | 400 | 4 px | 0,598 |
| 2 s | 100 | 16 px | 0,157 |

**Tab. 1** Beispielwerte und Ergebnisse aus Gl. (1). Das relative Maximum bezieht sich auf die Spitze des ruhenden Lichtflecks. Je länger der Verschluss öffnet, desto mehr Licht trifft den Sensor; ein niedrigerer ISO-Wert gleicht nur die Ausgabehelligkeit aus.

## Die Fläche unter der Kurve

Summiert man die mittlere Helligkeit über alle Positionen, umschließen alle drei Kurven dieselbe Fläche. Integriert man Gl. (1) über die gesamte waagerechte Achse, ändert die Verschiebung des Flecks das Integral nicht, also gilt

$$
\int_{-\infty}^{\infty}\bar L_t(x)\,\mathrm{d}x=\int_{-\infty}^{\infty}L_0(x)\,\mathrm{d}x \tag{2}
$$

Das erklärt die matte goldene Linie der Langzeitbelichtung. ==Was die Spitze an Höhe verliert, breitet sich zu beiden Seiten aus.== Beschneidet man das Bild zu eng, wandert der Lichtfleck aus dem Rahmen, und die Fläche im Ausschnitt nimmt ab.

Auf dem echten See erlischt ein Lichtreflex im Auf und Ab der Wellen plötzlich, und ein paar Schritte weiter blitzt der nächste auf. Beim nächsten Gang an den See richte ich das Objektiv auf das kleine Stück Wasser am Holzpfahl und mache erst eine Reihe kurzer Belichtungen – um zu sehen, wie viele einzelne Lichtpunkte diese goldene Linie eigentlich bilden.
