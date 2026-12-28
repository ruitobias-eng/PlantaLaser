package com.example.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.core.Point2D
import com.example.ui.theme.LaserBeamGlow
import com.example.ui.theme.LaserBeamRed
import com.example.ui.theme.LaserPrimary
import kotlin.math.max
import kotlin.math.min

@Composable
fun CadVisualizerCanvas(
    vertices: List<Point2D>,
    diagonalIndices: Pair<Int, Int>? = null,
    modifier: Modifier = Modifier,
    wallColor: Color = LaserPrimary,
    fillColor: Color = LaserPrimary.copy(alpha = 0.08f),
    showGrid: Boolean = true
) {
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(280.dp)
            .clip(RoundedCornerShape(16.dp))
            .background(Color(0xFF0F172A)) // Blueprint dark canvas
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height

            if (showGrid) {
                drawBlueprintGrid(width, height)
            }

            if (vertices.size < 2) return@Canvas

            // Compute bounding box for scaling
            var minX = Double.MAX_VALUE
            var maxX = -Double.MAX_VALUE
            var minY = Double.MAX_VALUE
            var maxY = -Double.MAX_VALUE

            for (v in vertices) {
                minX = min(minX, v.x)
                maxX = max(maxX, v.x)
                minY = min(minY, v.y)
                maxY = max(maxY, v.y)
            }

            val rangeX = max(0.5, maxX - minX)
            val rangeY = max(0.5, maxY - minY)

            val padding = 48f
            val availableW = width - 2 * padding
            val availableH = height - 2 * padding

            val scale = min(availableW / rangeX.toFloat(), availableH / rangeY.toFloat())

            // Center geometry in canvas
            val offsetX = padding + (availableW - rangeX.toFloat() * scale) / 2f - minX.toFloat() * scale
            // Invert Y axis for standard Cartesian screen display (Y going up)
            val offsetY = height - (padding + (availableH - rangeY.toFloat() * scale) / 2f) + minY.toFloat() * scale

            fun toScreen(p: Point2D): Offset {
                return Offset(
                    x = offsetX + p.x.toFloat() * scale,
                    y = offsetY - p.y.toFloat() * scale
                )
            }

            val screenPoints = vertices.map { toScreen(it) }

            // Draw polygon fill
            if (screenPoints.size >= 3) {
                val fillPath = Path().apply {
                    moveTo(screenPoints[0].x, screenPoints[0].y)
                    for (i in 1 until screenPoints.size) {
                        lineTo(screenPoints[i].x, screenPoints[i].y)
                    }
                    close()
                }
                drawPath(fillPath, color = fillColor)
            }

            // Draw diagonal if present
            if (diagonalIndices != null &&
                diagonalIndices.first < screenPoints.size &&
                diagonalIndices.second < screenPoints.size
            ) {
                val p1 = screenPoints[diagonalIndices.first]
                val p2 = screenPoints[diagonalIndices.second]
                val dashEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 8f), 0f)

                // Laser glow line
                drawLine(
                    color = LaserBeamGlow.copy(alpha = 0.4f),
                    start = p1,
                    end = p2,
                    strokeWidth = 6f
                )
                // Laser beam dashed line
                drawLine(
                    color = LaserBeamRed,
                    start = p1,
                    end = p2,
                    strokeWidth = 2.5f,
                    pathEffect = dashEffect
                )
            }

            // Draw walls (polygon outline)
            val wallPath = Path().apply {
                moveTo(screenPoints[0].x, screenPoints[0].y)
                for (i in 1 until screenPoints.size) {
                    lineTo(screenPoints[i].x, screenPoints[i].y)
                }
                close()
            }
            drawPath(
                path = wallPath,
                color = wallColor,
                style = Stroke(width = 4.5f)
            )

            // Draw vertices and dimension text
            val paint = android.graphics.Paint().apply {
                color = android.graphics.Color.WHITE
                textSize = 30f
                isAntiAlias = true
                typeface = android.graphics.Typeface.MONOSPACE
            }

            val labelLetters = listOf("A", "B", "C", "D", "E", "F", "G", "H")

            for (i in screenPoints.indices) {
                val pt = screenPoints[i]
                // Vertex circle
                drawCircle(color = Color(0xFF38BDF8), radius = 7f, center = pt)
                drawCircle(color = Color.White, radius = 4f, center = pt)

                // Vertex label
                val label = if (i < labelLetters.size) labelLetters[i] else "V$i"
                drawContext.canvas.nativeCanvas.drawText(
                    label,
                    pt.x + 10f,
                    pt.y - 10f,
                    paint
                )

                // Draw edge length midway along wall
                val nextPt = screenPoints[(i + 1) % screenPoints.size]
                val midX = (pt.x + nextPt.x) / 2f
                val midY = (pt.y + nextPt.y) / 2f
                val pOriginal1 = vertices[i]
                val pOriginal2 = vertices[(i + 1) % vertices.size]
                val lengthMeters = kotlin.math.hypot(pOriginal2.x - pOriginal1.x, pOriginal2.y - pOriginal1.y)

                val cotaPaint = android.graphics.Paint().apply {
                    color = android.graphics.Color.argb(200, 148, 163, 184)
                    textSize = 24f
                    isAntiAlias = true
                }
                drawContext.canvas.nativeCanvas.drawText(
                    "%.2f m".format(lengthMeters),
                    midX + 8f,
                    midY + 8f,
                    cotaPaint
                )
            }
        }

        // Overlay status badge
        Box(
            modifier = Modifier
                .padding(12.dp)
                .align(Alignment.BottomEnd)
                .background(Color(0x991E293B), RoundedCornerShape(8.dp))
                .padding(horizontal = 8.dp, vertical = 4.dp)
        ) {
            Text(
                text = "CAD 2D Engine · ${vertices.size} Vértices",
                color = Color(0xFF94A3B8),
                fontSize = 11.sp
            )
        }
    }
}

private fun DrawScope.drawBlueprintGrid(width: Float, height: Float) {
    val gridSize = 32f
    val gridColor = Color(0xFF1E293B)
    val majorGridColor = Color(0xFF334155)

    var x = 0f
    var count = 0
    while (x <= width) {
        val col = if (count % 4 == 0) majorGridColor else gridColor
        drawLine(color = col, start = Offset(x, 0f), end = Offset(x, height), strokeWidth = 1f)
        x += gridSize
        count++
    }

    var y = 0f
    count = 0
    while (y <= height) {
        val col = if (count % 4 == 0) majorGridColor else gridColor
        drawLine(color = col, start = Offset(0f, y), end = Offset(width, y), strokeWidth = 1f)
        y += gridSize
        count++
    }
}
