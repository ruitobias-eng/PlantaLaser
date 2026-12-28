package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme = darkColorScheme(
    primary = LaserPrimaryDark,
    onPrimary = Color.White,
    primaryContainer = Color(0xFF1E3A8A),
    onPrimaryContainer = Color(0xFFDBEAFE),
    secondary = LaserSecondaryDark,
    onSecondary = Color.White,
    background = LaserBackgroundDark,
    onBackground = LaserTextDark,
    surface = LaserSurfaceDark,
    onSurface = LaserTextDark,
    surfaceVariant = LaserSurfaceVariantDark,
    onSurfaceVariant = Color(0xFFCBD5E1),
    outline = LaserBorderDark,
    error = StatusError,
    onError = Color.White
)

private val LightColorScheme = lightColorScheme(
    primary = LaserPrimary,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDBEAFE),
    onPrimaryContainer = Color(0xFF1E3A8A),
    secondary = LaserSecondary,
    onSecondary = Color.White,
    background = LaserBackgroundLight,
    onBackground = LaserTextLight,
    surface = LaserSurfaceLight,
    onSurface = LaserTextLight,
    surfaceVariant = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF475569),
    outline = LaserBorderLight,
    error = StatusError,
    onError = Color.White
)

@Composable
fun PlantaLaserTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
