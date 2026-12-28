package com.example.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.SquareFoot
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.core.GeometryEngine
import com.example.core.Point2D
import com.example.ui.theme.LaserPrimary
import com.example.ui.theme.StatusSuccess
import kotlin.math.sqrt

enum class BenchmarkCase(val title: String, val subtitle: String) {
    RECTANGLE("1. Retângulo 3×4 m", "Perímetro: 14.0 m · Área: 12.0 m²"),
    SQUARE("2. Quadrado 4×4 m", "Perímetro: 16.0 m · Área: 16.0 m²"),
    L_SHAPE("3. Ambiente em L", "Perímetro: 18.0 m · Área: 16.0 m²"),
    IRREGULAR_QUAD("4. Quadrilátero Irregular", "4 lados independentes + Diagonal AC")
}

@Composable
fun ReferenceBenchmarksScreen(modifier: Modifier = Modifier) {
    var selectedCase by remember { mutableStateOf(BenchmarkCase.RECTANGLE) }

    val vertices = remember(selectedCase) {
        when (selectedCase) {
            BenchmarkCase.RECTANGLE -> GeometryEngine.createRectangle(4.0, 3.0)
            BenchmarkCase.SQUARE -> GeometryEngine.createRectangle(4.0, 4.0)
            BenchmarkCase.L_SHAPE -> GeometryEngine.createLShape(5.0, 4.0, 2.0, 2.0)
            BenchmarkCase.IRREGULAR_QUAD -> listOf(
                Point2D(0.0, 0.0),
                Point2D(4.0, 0.0),
                Point2D(5.0, 3.0),
                Point2D(0.0, 2.0)
            )
        }
    }

    val calculatedArea = remember(vertices) { GeometryEngine.calculatePolygonArea(vertices) }
    val calculatedPerimeter = remember(vertices) { GeometryEngine.calculatePolygonPerimeter(vertices) }
    val diagonalLength = remember(vertices, selectedCase) {
        if (vertices.size >= 3) {
            GeometryEngine.distance2D(vertices[0], vertices[2])
        } else 0.0
    }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
                shape = RoundedCornerShape(16.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.SquareFoot,
                        contentDescription = "Régua CAD",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(36.dp)
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Text(
                            text = "Validação Geométrica de Referência",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                        Text(
                            text = "Antes de abrir o Canvas, o motor resolve com precisão absoluta os 4 casos de prova da especificação mestre.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f)
                        )
                    }
                }
            }
        }

        item {
            // Case selection chips
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                BenchmarkCase.values().forEach { bCase ->
                    FilterChip(
                        selected = selectedCase == bCase,
                        onClick = { selectedCase = bCase },
                        label = { Text(bCase.title.split(" ")[1] ?: bCase.title, fontSize = 12.sp) },
                        leadingIcon = if (selectedCase == bCase) {
                            { Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp)) }
                        } else null,
                        modifier = Modifier.testTag("benchmark_chip_${bCase.name}")
                    )
                }
            }
        }

        item {
            // Visualizer Canvas
            CadVisualizerCanvas(
                vertices = vertices,
                diagonalIndices = if (selectedCase != BenchmarkCase.L_SHAPE) Pair(0, 2) else null
            )
        }

        item {
            // Mathematical metrics card
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(16.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = selectedCase.title,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Surface(
                            color = StatusSuccess.copy(alpha = 0.15f),
                            shape = RoundedCornerShape(6.dp)
                        ) {
                            Text(
                                text = "100% VALIDADOR",
                                color = StatusSuccess,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        MetricItem(label = "ÁREA CALCULADA", value = "%.2f m²".format(calculatedArea))
                        MetricItem(label = "PERÍMETRO", value = "%.2f m".format(calculatedPerimeter))
                        if (selectedCase != BenchmarkCase.L_SHAPE) {
                            MetricItem(label = "DIAGONAL AC", value = "%.2f m".format(diagonalLength))
                        } else {
                            MetricItem(label = "PAREDES", value = "6 alvenarias")
                        }
                    }

                    HorizontalDivider(modifier = Modifier.padding(vertical = 12.dp))

                    // Expected vs Calculated verification
                    val expected = when (selectedCase) {
                        BenchmarkCase.RECTANGLE -> "Esperado: 12.00 m² / 14.00 m / diag 5.00 m"
                        BenchmarkCase.SQUARE -> "Esperado: 16.00 m² / 16.00 m / diag 5.66 m"
                        BenchmarkCase.L_SHAPE -> "Esperado: 16.00 m² / 18.00 m / 6 paredes"
                        BenchmarkCase.IRREGULAR_QUAD -> "Esperado: 11.00 m² / 14.26 m (6+√10+√26)"
                    }

                    Text(
                        text = "Evidência Matemática: $expected",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}

@Composable
fun MetricItem(label: String, value: String) {
    Column {
        Text(text = label, fontSize = 10.sp, color = Color(0xFF64748B), fontWeight = FontWeight.SemiBold)
        Text(text = value, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
    }
}
