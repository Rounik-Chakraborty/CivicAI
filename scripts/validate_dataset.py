"""
CivicAI Dataset V2 Validator
Validates data integrity, null counts, duplicate records, class distributions, and train/val/test splits.
"""

import os
import sys
import pandas as pd

if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")

def validate_all():
    print("=" * 60)
    print("CIVICAI DATASET INTEGRITY VALIDATOR")
    print("=" * 60)
    
    files = ["complaints.csv", "categories.csv", "departments.csv", "train.csv", "validation.csv", "test.csv"]
    for f in files:
        p = os.path.join(DATA_DIR, f)
        if not os.path.exists(p):
            print(f"[FAIL] Missing file: {f}")
            return False
        df = pd.read_csv(p)
        print(f"[OK] File exists: {f:18s} | Rows: {len(df):6d} | Columns: {len(df.columns):2d}")
        
    master = pd.read_csv(os.path.join(DATA_DIR, "complaints.csv"))
    
    # 1. Check null values
    null_counts = master.isnull().sum().sum()
    print(f"\n1. Null Values Check: {null_counts} missing values found.")
    assert null_counts == 0, f"Expected 0 null values, found {null_counts}"
    
    # 2. Check duplicates
    duplicate_rows = master.duplicated().sum()
    duplicate_texts = master.duplicated(subset=["complaint_text"]).sum()
    print(f"2. Duplicate Check: {duplicate_rows} duplicate rows, {duplicate_texts} duplicate complaint texts.")
    assert duplicate_rows == 0, f"Duplicate rows detected: {duplicate_rows}"
    assert duplicate_texts == 0, f"Duplicate complaint texts detected: {duplicate_texts}"
    
    # 3. Check categories & subcategories
    cats = master["category"].nunique()
    subcats = master["subcategory"].nunique()
    depts = master["department"].nunique()
    print(f"3. Taxonomy Check: {cats} Categories, {subcats} Subcategories, {depts} Departments.")
    assert cats == 16, f"Expected 16 categories, found {cats}"
    assert subcats == 57, f"Expected 57 subcategories, found {subcats}"
    assert depts == 10, f"Expected 10 departments, found {depts}"
    
    # 4. Priority breakdown
    print("\n4. Priority Class Distribution:")
    for prio, count in master["priority"].value_counts().items():
        print(f"   - {prio:10s}: {count:6d} ({count/len(master)*100:.1f}%)")
        
    # 5. Splits Check
    train_df = pd.read_csv(os.path.join(DATA_DIR, "train.csv"))
    val_df = pd.read_csv(os.path.join(DATA_DIR, "validation.csv"))
    test_df = pd.read_csv(os.path.join(DATA_DIR, "test.csv"))
    
    print(f"\n5. Dataset Splits: Train={len(train_df)} ({len(train_df)/len(master)*100:.1f}%), Val={len(val_df)} ({len(val_df)/len(master)*100:.1f}%), Test={len(test_df)} ({len(test_df)/len(master)*100:.1f}%)")
    assert len(train_df) + len(val_df) + len(test_df) == len(master), "Split sum mismatch"
    
    print("\n" + "=" * 60)
    print("[SUCCESS] ALL DATASET INTEGRITY CHECKS PASSED SUCCESSFULLY!")
    print("=" * 60)
    return True

if __name__ == "__main__":
    validate_all()
