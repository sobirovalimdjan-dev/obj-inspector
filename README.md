# OBJ Inspector

Check a Wavefront OBJ mesh locally before handing it to another artist. The inspector shows source lines for invalid geometry and exports a JSON report. Uzbek and English interfaces are included.

## Boshlash

1. **OBJ-Inspector.html** faylini kompyuterga saqlang va Chrome yoki Edge orqali oching.
2. **Namunani tekshirish** tugmasini bosing. Jadvalda 3 ta muammo paydo bo‘ladi.
3. 3ds Max yoki SketchUp versiyangiz OBJ eksportini qo‘llasa, modelni Wavefront OBJ sifatida eksport qiling. **OBJ fayl tanlash** orqali shu faylni oching.
4. Jadvaldagi satr raqamlari OBJ matniga tegishli. Modelni asl dasturda tuzating va yana eksport qilib tekshiring. Qirra raqamlari OBJ nuqtalarining indekslarini bildiradi.

Ochiq qirralar soni alohida beriladi. Masalan, tekis to‘rtburchakning to‘rtta ochiq qirrasi bo‘lishi tabiiy. Yopiq jismda ochiq qirralar bo‘lsa, tutashmagan joylarni tekshiring.

## Quick start

Download **OBJ-Inspector.html** and open the saved file locally in a modern desktop browser. Choose English in the top right. Run the built-in example or drop a polygon OBJ file up to 15 MiB. No installation, external libraries, network requests or model uploads are needed. No scene is modified. Native MAX and SKP files require export first.

The sample has four faces. Line 7 reuses the vertices from line 5, line 8 references missing vertex 9, and the two accepted triangles traverse edge 1–3 in the same direction. The first incident line is shown for edge issues. Review adjacent face winding in the source application.

## Reading the report

- Vertices count declared positions, including invalid records to preserve indices. Positive indices must already exist. Negative indices are relative to the position list at that line.
- Faces with invalid indices, repeated indices, fewer than three vertices, zero area vectors or duplicate index sets are excluded from topology checks. Duplicates are candidates for review because a different order can change a polygon.
- Triangle count estimates n − 2 per accepted face. Materials count distinct usemtl names. The reader ignores texture and normal references, material libraries, curves and lines.
- Single-use edges are boundaries. More than two incident faces trigger an edge warning. Two faces traversing a shared edge in the same direction trigger a winding warning. Index seams are not welded. Self-intersections, near-zero areas and watertightness are not exhaustively tested.
- JSON includes aggregate counts and up to 500 diagnostic rows. Line 0 means the whole file. Reports may include short fragments of invalid vertex references. Review before sharing.

## Development

Use Node.js 20 or newer. Run `node --test test.js` and `node build.js` from this folder. The build embeds the worker from inspector.js into the index.html template to produce the standalone OBJ-Inspector.html. For local file use, open the built file.

For a bug report, include browser version, expected and observed results, and a minimal OBJ example you have permission to share. Please omit client assets and private information.

MIT license. See LICENSE.
