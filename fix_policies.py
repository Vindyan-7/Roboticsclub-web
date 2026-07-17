import re
import glob

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # Regex to find CREATE POLICY "name" ON table_name
    # Ensure we match multi-line policies properly without altering the rest of the statement
    pattern = re.compile(r'CREATE\s+POLICY\s+("?[A-Za-z0-9_\s]+"?)?\s*ON\s+([A-Za-z0-9_.]+)', re.IGNORECASE)
    
    def replacer(match):
        policy_name = match.group(1)
        table_name = match.group(2)
        # Avoid double replacing if DROP POLICY already exists right before
        # We'll just replace all CREATE POLICY, but we should make sure we didn't already have DROP POLICY IF EXISTS
        return f'DROP POLICY IF EXISTS {policy_name} ON {table_name};\nCREATE POLICY {policy_name} ON {table_name}'

    # First, let's remove any existing DROP POLICY IF EXISTS to avoid duplication if the script is run multiple times
    content = re.sub(r'DROP\s+POLICY\s+IF\s+EXISTS\s+("?[A-Za-z0-9_\s]+"?)?\s*ON\s+([A-Za-z0-9_.]+);\s*', '', content, flags=re.IGNORECASE)

    new_content = pattern.sub(replacer, content)
    
    with open(filepath, 'w') as f:
        f.write(new_content)
    print(f"Processed {filepath}")

for filepath in glob.glob('/home/vindyan/Projects/Robotics Club/supabase/*.sql'):
    process_file(filepath)
