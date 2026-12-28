package com.example.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.core.GeometryEngine
import com.example.ui.theme.LaserBeamRed
import com.example.ui.theme.StatusError
import com.example.ui.theme.StatusSuccess
import com.example.ui.theme.StatusWarning

@Composable
fun TrenaMockScreen(modifier: Modifier = Modifier) {
    // AR Simulation state
    var arScenario by remember { mutableStateOf("3.81m Normal") }
    var arSessionActive by remember { mutableStateOf(false) }
    var arLastReading by remember { mutableStateOf<String?>(null) }

    // Laser BLE state
    var isLaserConnected by remember { mutableStateOf(false) }
    var laserLastReading by remember { mutableStateOf<String?>(null) }

    // Voice testbed state
    var voiceInputText by remember { mutableStateOf("três metros e oitenta e um centímetros") }
    var voiceResultMeters by remember { mutableStateOf<Double?>(3.81) }

    // Unit converter
    var convValueStr by remember { mutableStateOf("3.81") }
    var convFrom by remember { mutableStateOf("m") }
    var convTo by remember { mutableStateOf("cm") }

    val convValue = convValueStr.toDoubleOrNull() ?: 0.0
    val converted = remember(convValue, convFrom, convTo) {
        GeometryEngine.convertLength(convValue, convFrom, convTo)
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
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Sensors, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Contratos de Hardware & Mocks Certificados",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Text(
                        text = "Simulação determinística dos contratos da Trena ARCore, Laser BLE e Reconhecimento de Voz.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // AR Simulation card
        item {
            Card(shape = RoundedCornerShape(14.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = "Trena ARCore (Simulação)", fontWeight = FontWeight.Bold)
                        Surface(
                            color = if (arSessionActive) StatusSuccess.copy(alpha = 0.15f) else Color.LightGray.copy(alpha = 0.3f),
                            shape = RoundedCornerShape(6.dp)
                        ) {
                            Text(
                                text = if (arSessionActive) "SESSÃO ATIVA" else "STANDBY",
                                color = if (arSessionActive) StatusSuccess else Color.Gray,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = arScenario == "3.81m Normal",
                            onClick = { arScenario = "3.81m Normal" },
                            label = { Text("3.81 m (Cenário A)") }
                        )
                        FilterChip(
                            selected = arScenario == "2.70m Altura",
                            onClick = { arScenario = "2.70m Altura" },
                            label = { Text("2.70 m Pé-direito") }
                        )
                        FilterChip(
                            selected = arScenario == "Perda Rastreamento",
                            onClick = { arScenario = "Perda Rastreamento" },
                            label = { Text("Perda Track") }
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                arSessionActive = true
                                arLastReading = when (arScenario) {
                                    "3.81m Normal" -> "Capturado: 3.81 m (Incerteza: ±15 mm · Tracking: GOOD)"
                                    "2.70m Altura" -> "Capturado: 2.70 m vertical (Incerteza: ±12 mm)"
                                    else -> "ERRO SIMULADO: Perda de rastreamento visual ARCore."
                                }
                            },
                            modifier = Modifier.weight(1f).testTag("button_start_ar_session")
                        ) {
                            Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Capturar Ponto AR")
                        }

                        OutlinedButton(
                            onClick = {
                                arSessionActive = false
                                arLastReading = null
                            },
                            modifier = Modifier.testTag("button_cancel_ar_session")
                        ) {
                            Text("Cancelar")
                        }
                    }

                    if (arLastReading != null) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = arLastReading!!,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            color = if (arScenario == "Perda Rastreamento") StatusError else StatusSuccess
                        )
                    }
                }
            }
        }

        // Bluetooth Laser card
        item {
            Card(shape = RoundedCornerShape(14.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = "Trena Laser Bluetooth BLE", fontWeight = FontWeight.Bold)
                        Surface(
                            color = if (isLaserConnected) StatusSuccess.copy(alpha = 0.15f) else StatusError.copy(alpha = 0.15f),
                            shape = RoundedCornerShape(6.dp)
                        ) {
                            Text(
                                text = if (isLaserConnected) "CONECTADO" else "DESCONECTADO",
                                color = if (isLaserConnected) StatusSuccess else StatusError,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { isLaserConnected = !isLaserConnected },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isLaserConnected) Color(0xFF64748B) else MaterialTheme.colorScheme.primary
                            ),
                            modifier = Modifier.weight(1f).testTag("button_toggle_laser")
                        ) {
                            Icon(Icons.Default.Bluetooth, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(if (isLaserConnected) "Desconectar" else "Conectar GLM 50 C")
                        }

                        Button(
                            onClick = {
                                laserLastReading = "Medição Laser: 3.810 m (±1.5 mm precisão ótica)"
                            },
                            enabled = isLaserConnected,
                            colors = ButtonDefaults.buttonColors(containerColor = LaserBeamRed),
                            modifier = Modifier.weight(1f).testTag("button_trigger_laser")
                        ) {
                            Icon(Icons.Default.FlashOn, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Disparar Laser")
                        }
                    }

                    if (isLaserConnected) {
                        laserLastReading?.let { reading ->
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = reading,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = LaserBeamRed
                            )
                        }
                    }
                }
            }
        }

        // Voice measurement parser testbed
        item {
            Card(shape = RoundedCornerShape(14.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(text = "Parser de Medição por Voz", fontWeight = FontWeight.Bold)
                    Text(text = "Testes determinísticos de frases em português", fontSize = 11.sp, color = Color.Gray)
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = voiceInputText,
                        onValueChange = {
                            voiceInputText = it
                            voiceResultMeters = GeometryEngine.parseVoiceOrText(it)
                        },
                        label = { Text("Frase falada ou texto") },
                        modifier = Modifier.fillMaxWidth().testTag("input_voice_text")
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    // Preset buttons
                    val presets = listOf(
                        "3.81 m",
                        "381 cm",
                        "3810 mm",
                        "3 metros e 81 centímetros",
                        "três metros e oitenta e um centímetros"
                    )

                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        presets.forEach { preset ->
                            SuggestionChip(
                                onClick = {
                                    voiceInputText = preset
                                    voiceResultMeters = GeometryEngine.parseVoiceOrText(preset)
                                },
                                label = { Text(preset, fontSize = 11.sp) }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text(text = "Resultado Canônico:", fontSize = 11.sp, color = Color.Gray)
                            Text(
                                text = if (voiceResultMeters != null) "%.4f metros (3.81 m)".format(voiceResultMeters) else "Entrada não reconhecida",
                                fontWeight = FontWeight.Bold,
                                color = if (voiceResultMeters != null) StatusSuccess else StatusError,
                                fontSize = 14.sp
                            )
                        }
                    }
                }
            }
        }

        // Units converter
        item {
            Card(shape = RoundedCornerShape(14.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(text = "Conversor de Unidades Físicas", fontWeight = FontWeight.Bold)
                    Spacer(modifier = Modifier.height(8.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(
                            value = convValueStr,
                            onValueChange = { convValueStr = it },
                            label = { Text("Valor") },
                            modifier = Modifier.weight(1.5f).testTag("input_conv_val")
                        )

                        // From chip
                        AssistChip(
                            onClick = {
                                convFrom = when (convFrom) {
                                    "m" -> "cm"
                                    "cm" -> "mm"
                                    "mm" -> "in"
                                    "in" -> "ft"
                                    else -> "m"
                                }
                            },
                            label = { Text("De: $convFrom") }
                        )

                        // To chip
                        AssistChip(
                            onClick = {
                                convTo = when (convTo) {
                                    "cm" -> "mm"
                                    "mm" -> "in"
                                    "in" -> "ft"
                                    "ft" -> "m"
                                    else -> "cm"
                                }
                            },
                            label = { Text("Para: $convTo") }
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "= %.4f %s".format(converted, convTo),
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
            }
        }
    }
}
