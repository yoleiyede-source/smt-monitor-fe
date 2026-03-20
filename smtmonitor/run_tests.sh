#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}SMT Monitor Test Runner${NC}"
echo "================================"

# Check if virtual environment is activated
if [[ "$VIRTUAL_ENV" == "" ]]; then
    echo -e "${YELLOW}Warning: No virtual environment detected${NC}"
    echo "Please activate your virtual environment first:"
    echo "  source venv/bin/activate"
    exit 1
fi

# Check if pytest is installed
if ! command -v pytest &> /dev/null; then
    echo -e "${RED}Error: pytest is not installed${NC}"
    echo "Please install pytest: pip install pytest pytest-django pytest-cov"
    exit 1
fi

# Parse command line arguments
TEST_PATH="${1:-}"
COVERAGE="${2:-}"

echo ""
echo "Running tests..."
echo ""

# Run tests based on arguments
if [ -z "$TEST_PATH" ]; then
    # Run all tests with coverage
    pytest --cov=apps --cov-report=html --cov-report=term-missing -v
else
    # Run specific test
    pytest "$TEST_PATH" -v
fi

# Check test result
if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✓ All tests passed!${NC}"
    echo ""
    echo "Coverage report generated at: htmlcov/index.html"
    echo "Open it with: open htmlcov/index.html (Mac) or xdg-open htmlcov/index.html (Linux)"
else
    echo ""
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi
