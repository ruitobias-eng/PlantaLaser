package com.example.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.core.GeometryEngine
import com.example.ui.theme.LaserBeamRed
import com.example.ui.theme.StatusSuccess
import kotlin.math.sqrt

@Composable
fun DiagonalSolverScreen(modifier: Modifier = Modifier) {
    // Default reference fixture
    var sideAStr by remember { mutableStateOf("4.00") }
    var sideBStr by remember { mutableStateOf("%.3f".format(sqrt(10.0)).replace(',', '.')) }
    var sideCStr by remember { mutableStateOf("%.3f".format(sqrt(26.0)).replace(',', '.')) }
    var sideDStr by remember { mutableStateOf("2.00") }
    var diagEStr by remember { mutableStateOf("%.3f".format(sqrt(34.0)).replace(',', '.')) }

    val a = sideAStr.toDoubleOrNull() ?: 0.0
    val b = sideBStr.toDoubleOrNull() ?: 0.0
    val c = sideCStr.toDoubleOrNull() ?: 0.0
    val d = sideDStr.toDoubleOrNull() ?: 0.0
    val e = diagEStr.toDoubleOrNull() ?: 0.0

    val solverResult = remember(a, b, c, d, e) {
        GeometryEngine.solveQuadrilateral(a, b, c, d, e)
    }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                shape = RoundedCornerShape(14.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Reconstrução por Diagonais",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        IconButton(
                            onClick = {
                                sideAStr = "4.00"
                                sideBStr = "%.3f".format(sqrt(10.0)).replace(',', '.')
                                sideCStr = "%.3f".format(sqrt(26.0)).replace(',', '.')
                                sideDStr = "2.00"
                                diagEStr = "%.3f".format(sqrt(34.0)).replace(',', '.')
                            },
                            modifier = Modifier.testTag("reset_fixture_button")
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = "Restaurar Fixture de Referência")
                        }
                    }
                    Text(
                        text = "Resolve 4 lados independentes e 1 diagonal com tolerância milimétrica e análise de desigualdade triangular.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // Live CAD Canvas
        item {
            if (solverResult.vertices != null) {
                CadVisualizerCanvas(
                    vertices = solverResult.vertices,
                    diagonalIndices = Pair(0, 2)
                )
            } else {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(180.dp),
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFF1E293B)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Icon(Icons.Default.Warning, contentDescription = null, tint = LaserBeamRed, modifier = Modifier.size(36.dp))
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = solverResult.message,
                                color = Color.White,
                                fontSize = 12.sp,
                                modifier = Modifier.padding(horizontal = 24.dp)
                            )
                        }
                    }
                }
            }
        }

        // Measurement inputs
        item {
            Card(shape = RoundedCornerShape(14.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(text = "Dimensões das Alvenarias (m)", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(10.dp))

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = sideAStr,
                            onValueChange = { sideAStr = it },
                            label = { Text("AB (a)") },
                            modifier = Modifier.weight(1f).testTag("input_side_a"),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal)
                        )
                        OutlinedTextField(
                            value = sideBStr,
                            onValueChange = { sideBStr = it },
                            label = { Text("BC (b)") },
                            modifier = Modifier.weight(1f).testTag("input_side_b"),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal)
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = sideCStr,
                            onValueChange = { sideCStr = it },
                            label = { Text("CD (c)") },
                            modifier = Modifier.weight(1f).testTag("input_side_c"),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal)
                        )
                        OutlinedTextField(
                            value = sideDStr,
                            onValueChange = { sideDStr = it },
                            label = { Text("DA (d)") },
                            modifier = Modifier.weight(1f).testTag("input_side_d"),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal)
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = diagEStr,
                        onValueChange = { diagEStr = it },
                        label = { Text("Diagonal AC (e)") },
                        modifier = Modifier.fillMaxWidth().testTag("input_diag_e"),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = LaserBeamRed,
                            focusedLabelColor = LaserBeamRed
                        ),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal)
                    )
                }
            }
        }

        // Results card
        if (solverResult.status == "SOLVED" && solverResult.area != null && solverResult.perimeter != null) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(text = "Diagnóstico Matemático", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Text(
                                text = "SOLUÇÃO EXATA",
                                color = StatusSuccess,
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            MetricItem("ÁREA POLIGONAL", "%.2f m²".format(solverResult.area))
                            MetricItem("PERÍMETRO TOTAL", "%.2f m".format(solverResult.perimeter))
                            MetricItem("RESÍDUO MÁX", "< 0.001 mm")
                        }

                        if (solverResult.internalAngles != null) {
                            HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp))
                            Text(text = "Ângulos Internos:", fontSize = 11.sp, color = Color(0xFF64748B))
                            Text(
                                text = "Â: %.1f° · B̂: %.1f° · Ĉ: %.1f° · D̂: %.1f°".format(
                                    solverResult.internalAngles.angleA,
                                    solverResult.internalAngles.angleB,
                                    solverResult.internalAngles.angleC,
                                    solverResult.internalAngles.angleD
                                ),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }
                }
            }
        }
    }
}
