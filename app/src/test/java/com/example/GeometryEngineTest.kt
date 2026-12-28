package com.example

import com.example.core.GeometryEngine
import com.example.core.Point2D
import com.example.core.Point3D
import org.junit.Assert.*
import org.junit.Test
import kotlin.math.sqrt

class GeometryEngineTest {

    @Test
    fun testRectangle3x4() {
        val rect = GeometryEngine.createRectangle(4.0, 3.0)
        val area = GeometryEngine.calculatePolygonArea(rect)
        val perimeter = GeometryEngine.calculatePolygonPerimeter(rect)
        val diagonal = GeometryEngine.distance2D(rect[0], rect[2])

        assertEquals(12.0, area, 1e-6)
        assertEquals(14.0, perimeter, 1e-6)
        assertEquals(5.0, diagonal, 1e-6)
    }

    @Test
    fun testSquare4x4() {
        val square = GeometryEngine.createRectangle(4.0, 4.0)
        val area = GeometryEngine.calculatePolygonArea(square)
        val perimeter = GeometryEngine.calculatePolygonPerimeter(square)
        val diagonal = GeometryEngine.distance2D(square[0], square[2])

        assertEquals(16.0, area, 1e-6)
        assertEquals(16.0, perimeter, 1e-6)
        assertEquals(4.0 * sqrt(2.0), diagonal, 1e-6)
    }

    @Test
    fun testLShape5x4With2x2Cutout() {
        val lShape = GeometryEngine.createLShape(5.0, 4.0, 2.0, 2.0)
        val area = GeometryEngine.calculatePolygonArea(lShape)
        val perimeter = GeometryEngine.calculatePolygonPerimeter(lShape)

        assertEquals(16.0, area, 1e-6)
        assertEquals(18.0, perimeter, 1e-6)
        assertEquals(6, lShape.size)
    }

    @Test
    fun testIrregularQuadrilateralWithDiagonalSolver() {
        val a = 4.0
        val b = sqrt(10.0)
        val c = sqrt(26.0)
        val d = 2.0
        val e = sqrt(34.0)

        val result = GeometryEngine.solveQuadrilateral(a, b, c, d, e)

        assertEquals("SOLVED", result.status)
        assertNotNull(result.vertices)
        assertNotNull(result.area)
        assertNotNull(result.perimeter)

        assertEquals(11.0, result.area!!, 1e-5)
        val expectedPerimeter = 6.0 + sqrt(10.0) + sqrt(26.0)
        assertEquals(expectedPerimeter, result.perimeter!!, 1e-5)

        // Verify residuals are near 0
        result.residuals.values.forEach { res ->
            assertTrue(res < 1e-5)
        }
    }

    @Test
    fun test3DDistanceAndARProjections() {
        val a = Point3D(0.0, 0.0, 0.0)
        val b = Point3D(3.0, 4.0, 0.0)

        assertEquals(5.0, GeometryEngine.distance3D(a, b), 1e-6)
        assertEquals(3.0, GeometryEngine.horizontalDistance(a, b), 1e-6)
        assertEquals(4.0, GeometryEngine.verticalDistance(a, b), 1e-6)
    }

    @Test
    fun testUnitConversions() {
        assertEquals(100.0, GeometryEngine.convertLength(1.0, "m", "cm"), 1e-6)
        assertEquals(1000.0, GeometryEngine.convertLength(1.0, "m", "mm"), 1e-6)
        assertEquals(1.0, GeometryEngine.convertLength(100.0, "cm", "m"), 1e-6)
    }

    @Test
    fun testVoiceOrTextParser() {
        val parsed1 = GeometryEngine.parseVoiceOrText("3.81 m")
        assertNotNull(parsed1)
        assertEquals(3.81, parsed1!!, 1e-4)

        val parsed2 = GeometryEngine.parseVoiceOrText("381 cm")
        assertNotNull(parsed2)
        assertEquals(3.81, parsed2!!, 1e-4)
    }
}
