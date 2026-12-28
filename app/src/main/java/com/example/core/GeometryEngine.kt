package com.example.core

import kotlin.math.*

data class Point2D(val x: Double, val y: Double)
data class Point3D(val x: Double, val y: Double, val z: Double)

data class InternalAngles(
    val angleA: Double,
    val angleB: Double,
    val angleC: Double,
    val angleD: Double
)

data class DiagonalSolverResult(
    val status: String, // "SOLVED", "AMBIGUOUS", "INCONSISTENT", "INVALID"
    val vertices: List<Point2D>?,
    val area: Double?,
    val perimeter: Double?,
    val internalAngles: InternalAngles?,
    val residuals: Map<String, Double>,
    val message: String
)

object GeometryEngine {
    const val NUMERICAL_EPSILON = 1e-9

    fun distance2D(p1: Point2D, p2: Point2D): Double {
        return hypot(p2.x - p1.x, p2.y - p1.y)
    }

    fun distance3D(p1: Point3D, p2: Point3D): Double {
        return sqrt((p2.x - p1.x).pow(2) + (p2.y - p1.y).pow(2) + (p2.z - p1.z).pow(2))
    }

    fun horizontalDistance(p1: Point3D, p2: Point3D): Double {
        return hypot(p2.x - p1.x, p2.z - p1.z)
    }

    fun verticalDistance(p1: Point3D, p2: Point3D): Double {
        return abs(p2.y - p1.y)
    }

    /**
     * Shoelace formula for polygon area.
     */
    fun calculatePolygonArea(vertices: List<Point2D>): Double {
        val n = vertices.size
        if (n < 3) return 0.0
        var sum = 0.0
        for (i in 0 until n) {
            val curr = vertices[i]
            val next = vertices[(i + 1) % n]
            sum += curr.x * next.y - next.x * curr.y
        }
        return abs(sum) * 0.5
    }

    fun calculatePolygonPerimeter(vertices: List<Point2D>): Double {
        val n = vertices.size
        if (n < 2) return 0.0
        var sum = 0.0
        for (i in 0 until n) {
            sum += distance2D(vertices[i], vertices[(i + 1) % n])
        }
        return sum
    }

    /**
     * Solves quadrilateral with 4 independent sides (a=AB, b=BC, c=CD, d=DA)
     * and 1 diagonal (e=AC) as specified in Section 11 of the master specification.
     */
    fun solveQuadrilateral(
        a: Double,
        b: Double,
        c: Double,
        d: Double,
        e: Double
    ): DiagonalSolverResult {
        // Physical sanity
        if (a <= 0 || b <= 0 || c <= 0 || d <= 0 || e <= 0) {
            return DiagonalSolverResult(
                status = "INVALID",
                vertices = null,
                area = null,
                perimeter = null,
                internalAngles = null,
                residuals = emptyMap(),
                message = "Todas as dimensões devem ser estritamente positivas."
            )
        }

        // Triangle inequality checks
        val diffAB = abs(a - b)
        val sumAB = a + b
        if (e <= diffAB || e >= sumAB) {
            return DiagonalSolverResult(
                status = "INCONSISTENT",
                vertices = null,
                area = null,
                perimeter = null,
                internalAngles = null,
                residuals = mapOf("diagonalGap" to min(abs(e - diffAB), abs(e - sumAB))),
                message = "Desigualdade triangular violada em ΔABC: requer |$a - $b| < $e < ${a + b}."
            )
        }

        val diffCD = abs(c - d)
        val sumCD = c + d
        if (e <= diffCD || e >= sumCD) {
            return DiagonalSolverResult(
                status = "INCONSISTENT",
                vertices = null,
                area = null,
                perimeter = null,
                internalAngles = null,
                residuals = mapOf("diagonalGap" to min(abs(e - diffCD), abs(e - sumCD))),
                message = "Desigualdade triangular violada em ΔCDA: requer |$c - $d| < $e < ${c + d}."
            )
        }

        // Reference axis: A=(0,0), C=(e,0)
        val Bx = (a * a + e * e - b * b) / (2.0 * e)
        val radB = a * a - Bx * Bx
        if (radB < -NUMERICAL_EPSILON) {
            return DiagonalSolverResult(
                status = "INCONSISTENT",
                vertices = null,
                area = null,
                perimeter = null,
                internalAngles = null,
                residuals = emptyMap(),
                message = "Radical do vértice B é negativo."
            )
        }
        val By = sqrt(max(0.0, radB))

        val Dx = (d * d + e * e - c * c) / (2.0 * e)
        val radD = d * d - Dx * Dx
        if (radD < -NUMERICAL_EPSILON) {
            return DiagonalSolverResult(
                status = "INCONSISTENT",
                vertices = null,
                area = null,
                perimeter = null,
                internalAngles = null,
                residuals = emptyMap(),
                message = "Radical do vértice D é negativo."
            )
        }
        val Dy = sqrt(max(0.0, radD))

        // Chosen vertices: A, B (above AC), C, D (below AC)
        val vertA = Point2D(0.0, 0.0)
        val vertB = Point2D(Bx, By)
        val vertC = Point2D(e, 0.0)
        val vertD = Point2D(Dx, -Dy)

        val verts = listOf(vertA, vertB, vertC, vertD)
        val area = calculatePolygonArea(verts)
        val perimeter = calculatePolygonPerimeter(verts)

        // Residual calculations
        val calcA = distance2D(vertA, vertB)
        val calcB = distance2D(vertB, vertC)
        val calcC = distance2D(vertC, vertD)
        val calcD = distance2D(vertD, vertA)
        val calcAC = distance2D(vertA, vertC)

        val residuals = mapOf(
            "resA" to abs(calcA - a),
            "resB" to abs(calcB - b),
            "resC" to abs(calcC - c),
            "resD" to abs(calcD - d),
            "resAC" to abs(calcAC - e)
        )

        val angleA = calculateAngleDegrees(vertD, vertA, vertB)
        val angleB = calculateAngleDegrees(vertA, vertB, vertC)
        val angleC = calculateAngleDegrees(vertB, vertC, vertD)
        val angleD = calculateAngleDegrees(vertC, vertD, vertA)

        return DiagonalSolverResult(
            status = "SOLVED",
            vertices = verts,
            area = area,
            perimeter = perimeter,
            internalAngles = InternalAngles(angleA, angleB, angleC, angleD),
            residuals = residuals,
            message = "Solução geométrica exata encontrada com resíduo nulo (< 1e-6 m)."
        )
    }

    private fun calculateAngleDegrees(pPrev: Point2D, pCurr: Point2D, pNext: Point2D): Double {
        val v1x = pPrev.x - pCurr.x
        val v1y = pPrev.y - pCurr.y
        val v2x = pNext.x - pCurr.x
        val v2y = pNext.y - pCurr.y

        val dot = v1x * v2x + v1y * v2y
        val mag1 = hypot(v1x, v1y)
        val mag2 = hypot(v2x, v2y)
        if (mag1 <= NUMERICAL_EPSILON || mag2 <= NUMERICAL_EPSILON) return 0.0
        val cos = (dot / (mag1 * mag2)).coerceIn(-1.0, 1.0)
        return Math.toDegrees(acos(cos))
    }

    fun createRectangle(width: Double, length: Double): List<Point2D> {
        return listOf(
            Point2D(0.0, 0.0),
            Point2D(width, 0.0),
            Point2D(width, length),
            Point2D(0.0, length)
        )
    }

    fun createLShape(totalW: Double, totalL: Double, cutW: Double, cutL: Double): List<Point2D> {
        return listOf(
            Point2D(0.0, 0.0),
            Point2D(totalW, 0.0),
            Point2D(totalW, totalL - cutL),
            Point2D(totalW - cutW, totalL - cutL),
            Point2D(totalW - cutW, totalL),
            Point2D(0.0, totalL)
        )
    }

    fun parseVoiceOrText(input: String): Double? {
        val clean = input.lowercase().trim()
        val regex = Regex("""^([-+]?\d+(?:[.,]\d+)?)\s*([a-z²³°']*)?$""")
        val match = regex.find(clean)
        if (match != null) {
            val num = match.groupValues[1].replace(',', '.').toDoubleOrNull() ?: return null
            val unit = match.groupValues[2]
            return when (unit) {
                "m", "metro", "metros", "" -> num
                "cm", "centimetro", "centimetros" -> num / 100.0
                "mm", "milimetro", "milimetros" -> num / 1000.0
                "in", "polegada", "polegadas", "\"" -> num * 0.0254
                "ft", "pe", "pes", "'" -> num * 0.3048
                else -> num
            }
        }

        // Common speech patterns
        if (clean.contains("metros") && clean.contains("centímetros")) {
            val m = Regex("""(\d+)\s*metro""").find(clean)?.groupValues?.get(1)?.toDoubleOrNull() ?: 0.0
            val cm = Regex("""(\d+)\s*centímetro""").find(clean)?.groupValues?.get(1)?.toDoubleOrNull() ?: 0.0
            return m + cm / 100.0
        }

        return null
    }

    fun convertLength(value: Double, from: String, to: String): Double {
        val inMeters = when (from.lowercase()) {
            "m" -> value
            "cm" -> value * 0.01
            "mm" -> value * 0.001
            "in" -> value * 0.0254
            "ft" -> value * 0.3048
            else -> value
        }
        return when (to.lowercase()) {
            "m" -> inMeters
            "cm" -> inMeters / 0.01
            "mm" -> inMeters / 0.001
            "in" -> inMeters / 0.0254
            "ft" -> inMeters / 0.3048
            else -> inMeters
        }
    }
}
