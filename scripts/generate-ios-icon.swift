import AppKit

func color(_ r: CGFloat, _ g: CGFloat, _ b: CGFloat, _ a: CGFloat = 1) -> CGColor {
    CGColor(red: r / 255, green: g / 255, blue: b / 255, alpha: a)
}

func drawBotanicalMark(in context: CGContext, center: CGPoint, radius: CGFloat, petalColor: CGColor, ringColor: CGColor) {
    context.saveGState()
    context.translateBy(x: center.x, y: center.y)

    // Six sculpted botanical petals arranged symmetrically
    let petalWidth = radius * 0.42
    let petalLength = radius * 0.72
    let offset = radius * 0.56

    context.setFillColor(petalColor)
    for step in 0..<6 {
        let angle = CGFloat(step) * (.pi / 3)
        context.saveGState()
        context.rotate(by: angle)
        let path = CGMutablePath()
        let baseY = offset - petalLength * 0.42
        let tipY = offset + petalLength * 0.58
        path.move(to: CGPoint(x: 0, y: baseY))
        path.addCurve(
            to: CGPoint(x: 0, y: tipY),
            control1: CGPoint(x: petalWidth, y: baseY + petalLength * 0.34),
            control2: CGPoint(x: petalWidth * 0.34, y: tipY - petalLength * 0.14)
        )
        path.addCurve(
            to: CGPoint(x: 0, y: baseY),
            control1: CGPoint(x: -petalWidth * 0.34, y: tipY - petalLength * 0.14),
            control2: CGPoint(x: -petalWidth, y: baseY + petalLength * 0.34)
        )
        path.closeSubpath()
        context.addPath(path)
        context.fillPath()
        context.restoreGState()
    }

    // Center botanical ring
    let ringRadius = radius * 0.17
    context.setStrokeColor(ringColor)
    context.setLineWidth(radius * 0.08)
    context.strokeEllipse(in: CGRect(x: -ringRadius, y: -ringRadius, width: ringRadius * 2, height: ringRadius * 2))
    context.restoreGState()
}

func renderIcon(size: Int, rounded: Bool, safeScale: CGFloat, to path: String) throws {
    let alpha: CGImageAlphaInfo = rounded ? .premultipliedLast : .noneSkipLast
    let space = CGColorSpaceCreateDeviceRGB()
    let context = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0, space: space, bitmapInfo: alpha.rawValue)!
    let rect = CGRect(x: 0, y: 0, width: size, height: size)

    if rounded {
        context.clear(rect)
        let corner = CGFloat(size) * 0.22
        let clip = CGPath(roundedRect: rect, cornerWidth: corner, cornerHeight: corner, transform: nil)
        context.addPath(clip)
        context.clip()
    }

    let gradient = CGGradient(
        colorsSpace: space,
        colors: [color(110, 43, 75), color(74, 25, 49)] as CFArray,
        locations: [0, 1]
    )!
    context.drawLinearGradient(gradient, start: CGPoint(x: 0, y: CGFloat(size)), end: CGPoint(x: CGFloat(size), y: 0), options: [])

    let radius = CGFloat(size) * 0.37 * safeScale
    drawBotanicalMark(
        in: context,
        center: CGPoint(x: CGFloat(size) / 2, y: CGFloat(size) / 2),
        radius: radius,
        petalColor: color(248, 247, 250),
        ringColor: color(224, 200, 213)
    )

    let rep = NSBitmapImageRep(cgImage: context.makeImage()!)
    try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}

func renderSplash(size: Int, to path: String) throws {
    let space = CGColorSpaceCreateDeviceRGB()
    let context = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0, space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    let rect = CGRect(x: 0, y: 0, width: size, height: size)
    context.setFillColor(color(248, 247, 250))
    context.fill(rect)

    drawBotanicalMark(
        in: context,
        center: CGPoint(x: CGFloat(size) / 2, y: CGFloat(size) / 2),
        radius: CGFloat(size) * 0.065,
        petalColor: color(110, 43, 75),
        ringColor: color(216, 192, 205)
    )

    let rep = NSBitmapImageRep(cgImage: context.makeImage()!)
    try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}

let args = CommandLine.arguments
if args.count >= 2 && args[1] == "--all" {
    try renderIcon(size: 512, rounded: true, safeScale: 1.0, to: "src/app/icon.png")
    try renderIcon(size: 180, rounded: false, safeScale: 1.0, to: "src/app/apple-icon.png")
    try renderIcon(size: 192, rounded: false, safeScale: 1.0, to: "public/icon-192.png")
    try renderIcon(size: 512, rounded: false, safeScale: 1.0, to: "public/icon-512.png")
    try renderIcon(size: 512, rounded: false, safeScale: 0.78, to: "public/icon-maskable-512.png")
    try renderIcon(size: 1024, rounded: false, safeScale: 1.0, to: "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png")
    for name in ["splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"] {
        try renderSplash(size: 2732, to: "ios/App/App/Assets.xcassets/Splash.imageset/\(name)")
    }
} else if args.count >= 2 {
    try renderIcon(size: 1024, rounded: false, safeScale: 1.0, to: args[1])
}
