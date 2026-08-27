import os
import sys
import json
from datetime import datetime

def calculate_formatted_size(size_bytes):
    if size_bytes < 1024:
        return f"{size_bytes} B"
    for unit in ['KB', 'MB', 'GB', 'TB']:
        size_bytes /= 1024.0
        if size_bytes < 1024:
            return f"{size_bytes:.2f} {unit}"
    return f"{size_bytes:.2f} PB"

def get_category(ext):
    ext = ext.lower().strip('.')
    if ext in ['pdf', 'doc', 'docx', 'txt', 'rtf', 'csv', 'xls', 'xlsx', 'ppt', 'pptx', 'md']:
        return 'DOCUMENTS'
    if ext in ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'heic']:
        return 'IMAGES'
    if ext in ['mp4', 'mkv', 'mov', 'avi', 'wmv', 'webm']:
        return 'VIDEOS'
    if ext in ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a']:
        return 'AUDIO'
    if ext in ['zip', 'rar', '7z', 'tar', 'gz', 'bz2']:
        return 'ARCHIVES'
    if ext in ['java', 'js', 'jsx', 'ts', 'tsx', 'py', 'cpp', 'c', 'html', 'css', 'json', 'xml', 'sql', 'sh', 'go', 'rs']:
        return 'CODE'
    if ext in ['exe', 'dmg', 'pkg', 'app', 'deb']:
        return 'EXECUTABLES'
    return 'OTHER'

def catalog_files(target_dir, txt_output_path, json_output_path):
    print(f"Scanning directory: {target_dir} ...")
    file_records = []
    total_files = 0
    total_bytes = 0

    with open(txt_output_path, 'w', encoding='utf-8') as f_txt:
        f_txt.write("========================================================================\n")
        f_txt.write(f"           COMPUTER FILES CATALOG INDEX - {datetime.now()}\n")
        f_txt.write("========================================================================\n\n")

        for root, dirs, files in os.walk(target_dir):
            # Skip hidden directories like .git, .cache, .gemini
            dirs[:] = [d for d in dirs if not d.startswith('.')]

            for file_name in files:
                if file_name.startswith('.'):
                    continue

                full_path = os.path.join(root, file_name)
                try:
                    stat = os.stat(full_path)
                    size = stat.st_size
                    total_bytes += size
                    total_files += 1

                    ext = os.path.splitext(file_name)[1]
                    category = get_category(ext)
                    modified_time = datetime.fromtimestamp(stat.st_mtime).strftime('%Y-%m-%d %H:%M:%S')

                    record = {
                        "name": file_name,
                        "path": full_path,
                        "category": category,
                        "size": size,
                        "formattedSize": calculate_formatted_size(size),
                        "lastModified": modified_time
                    }
                    file_records.append(record)

                    f_txt.write(f"File: {file_name}\n")
                    f_txt.write(f"Path: {full_path}\n")
                    f_txt.write(f"Category: {category} | Size: {calculate_formatted_size(size)} | Modified: {modified_time}\n")
                    f_txt.write("-" * 70 + "\n")

                except Exception as e:
                    continue

        f_txt.write("\n========================================================================\n")
        f_txt.write(f"CATALOG SUMMARY: Total Files: {total_files} | Total Storage: {calculate_formatted_size(total_bytes)}\n")
        f_txt.write("========================================================================\n")

    with open(json_output_path, 'w', encoding='utf-8') as f_json:
        json.dump({
            "generatedAt": str(datetime.now()),
            "totalFiles": total_files,
            "totalBytes": total_bytes,
            "formattedTotalStorage": calculate_formatted_size(total_bytes),
            "files": file_records
        }, f_json, indent=2)

    print(f"Catalog successfully generated!")
    print(f"Total Files Cataloged: {total_files}")
    print(f"Total Storage Scanned: {calculate_formatted_size(total_bytes)}")
    print(f"Text Catalog File: {txt_output_path}")
    print(f"JSON Catalog File: {json_output_path}")

if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else "/Users/shivamkumar"
    txt_file = "/Users/shivamkumar/.gemini/antigravity/scratch/smart-file-organizer/computer_files_catalog.txt"
    json_file = "/Users/shivamkumar/.gemini/antigravity/scratch/smart-file-organizer/computer_files_catalog.json"
    catalog_files(target, txt_file, json_file)
